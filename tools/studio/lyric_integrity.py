"""Conferência de regiões suspeitas sem alterar os arquivos de origem."""
import hashlib
import json
import os
import tempfile
from pathlib import Path

from lyrics_align import language_for
from syllable_repair import key


def possible_choir(lead, choir, start, end):
    if lead is None or choir is None:
        return True
    def level(audio):
        part = audio[start*16:end*16]
        return float((part**2).mean()**.5) if len(part) else 0
    main, backing = level(lead), level(choir)
    return main < .01 or backing >= main*.25


def regions(lines, duration, lead=None, choir=None):
    previous = 0
    windows = []
    for i, line in enumerate(lines):
        start, end = line['start_ms'], line['end_ms']
        if start - previous > 3500:
            windows.append((max(0, previous - 4000), min(duration, start + 4000)))
        if (start < previous - 100 and not possible_choir(lead, choir, start, previous)
                or start < previous - 500
                or any(t['end_ms'] - t['start_ms'] > 2700 for t in line['syllables'])):
            windows.append((max(0, start - 9000), min(duration, end + 8000)))
        previous = max(previous, end)
    if duration - previous > 2500:
        windows.append((max(0, previous - 12000), duration))
    merged = []
    for start, end in sorted(windows):
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(end, merged[-1][1]))
        else:
            merged.append((start, end))
    for start, end in merged:
        while end - start > 28000:
            yield start, start + 28000
            start += 20000
        yield start, end


def retime(line, words):
    tokens = line['syllables']
    result, pos = [], 0
    for text, (_, start, end, _) in zip(line['text'].split(), words, strict=True):
        group = []
        while pos < len(tokens) and len(''.join(key(t['text']) for t in group)) < len(key(text)):
            group.append(tokens[pos])
            pos += 1
        if not group or ''.join(key(t['text']) for t in group) != key(text) or end-start < 40*len(group):
            return None
        if result and start < result[-1]['end_ms']:
            return None
        total = sum(t['end_ms']-t['start_ms'] for t in group)
        elapsed = 0
        for token in group:
            left = start + round((end-start)*elapsed/total)
            elapsed += token['end_ms']-token['start_ms']
            right = start + round((end-start)*elapsed/total)
            if right <= left:
                return None
            result.append(dict(text=token['text'], start_ms=left, end_ms=right))
    if pos == len(tokens):
        return dict(line, syllables=result, start_ms=result[0]['start_ms'], end_ms=result[-1]['end_ms'])


def template(text):
    return dict(text=text, words=[], syllables=[dict(text=w, start_ms=0, end_ms=1) for w in text.split()])


def recover(lines, words, duration, references=()):
    """Exige uma âncora cantada e uma continuação conhecida e confirmada."""
    heard = [key(w[0]) for w in words]
    pairs = list(zip(lines, lines[1:]))
    pairs.extend((template(a), template(b)) for a,b in references)
    # No início, a primeira linha conhecida serve de confirmação posterior.
    first = lines[0]
    anchor = list(map(key, first['text'].split()))
    if len(anchor) >= 4:
        for missing, known in pairs:
            if key(known['text']) != key(first['text']):
                continue
            phrase = list(map(key, missing['text'].split()))
            n = len(phrase)
            if n < 4 or phrase == anchor:
                continue
            for k in range(n, len(words)-len(anchor)+1):
                if heard[k-n:k] != phrase or heard[k:k+len(anchor)] != anchor:
                    continue
                before = words[k-n:k]
                if (0 <= before[0][1] and before[-1][2] <= first['start_ms']
                        and 0 <= words[k][1]-before[-1][2] <= 2000
                        and abs(words[k][1]-first['start_ms']) <= 1200
                        and sum(w[3] for w in before) >= .75*n):
                    added = retime(missing, before)
                    if added:
                        return [added] + lines
    for i, line in enumerate(lines):
        anchor = list(map(key, line['text'].split()))
        n = len(anchor)
        if n < 4:
            continue
        limit = lines[i+1]['start_ms'] if i+1 < len(lines) else duration
        for other, following in pairs:
            if other is line or key(other['text']) != key(line['text']):
                continue
            phrase = list(map(key, following['text'].split()))
            if len(phrase) < 4 or (i+1 < len(lines) and key(lines[i+1]['text']) == key(following['text'])):
                continue
            for k in range(n, len(words)-len(phrase)+1):
                if heard[k:k+len(phrase)] != phrase:
                    continue
                before, after = words[k-n:k], words[k:k+len(phrase)]
                if (abs(before[0][1]-line['start_ms']) > 1200 or after[-1][2] > limit
                        or sum(a == b for a,b in zip(anchor, heard[k-n:k])) < .8*n
                        or sum(w[3] for w in after) < .65*len(after)
                        or not 0 <= after[0][1]-before[-1][2] <= 2000):
                    continue
                first, second = retime(line, before), retime(following, after)
                if first and second and first['start_ms'] >= (lines[i-1]['end_ms'] if i else 0):
                    return lines[:i] + [first, second] + lines[i+1:]
    return lines


def sustain(audio, line):
    """Estende somente a última sílaba até a queda contínua de energia."""
    end = line['end_ms']
    def rms(ms):
        chunk = audio[ms*16:(ms+100)*16]
        return float((chunk**2).mean()**.5) if len(chunk) else 0
    threshold = max(.02, rms(max(0, end-100))*.25)
    for ms in range(end, min(end+4000, len(audio)//16-300), 100):
        if rms(ms) < threshold:
            if rms(ms+100) < threshold and rms(ms+200) < threshold:
                line['end_ms'] = line['syllables'][-1]['end_ms'] = ms
            break


def check(directory, vocal, duration, model_dir, job=None):
    import whisper
    import stable_whisper
    directory = Path(directory)
    target = directory/'revisao.json'
    if target.exists():
        return
    raw = (directory/'silabas.json').read_bytes()
    source = json.loads(raw)
    lines = source['lines']
    references = []
    source_file = directory/'linhas.json'
    if source_file.is_file():
        payload = source_file.read_bytes()
        if hashlib.sha256(payload).hexdigest() != source['sourceLinesSha256']:
            return
        references = json.loads(payload).get('references', [])
    lead = choir = None
    if job and any(a['end_ms'] > b['start_ms']+100 for a,b in zip(lines, lines[1:])):
        from project_reuse import _safe_file
        stems = json.loads((Path(job)/'manifest.json').read_bytes())['stems']
        if 'Voz principal (candidata)' in stems and 'Coral (candidato)' in stems:
            lead, choir = [whisper.load_audio(str(_safe_file(Path(job), stems[name])))
                           for name in ('Voz principal (candidata)', 'Coral (candidato)')]
    windows = list(regions(lines, duration, lead, choir))
    if not windows or not (Path(model_dir)/'base.pt').is_file():
        return
    with Path(vocal).open('rb') as stream:
        if hashlib.file_digest(stream, 'sha256').hexdigest() != source['vocalSha256']:
            return
    audio = whisper.load_audio(str(vocal))
    model = stable_whisper.load_model('base', device='cpu', download_root=str(model_dir))
    lang = language_for(' '.join(l['text'] for l in lines))
    # Prioriza palavras alongadas com contexto anterior, mesmo em janelas sobrepostas.
    focused = [(max(0, l['start_ms']//1000*1000-9000), min(duration, l['start_ms']+16000))
               for l in lines if any(t['end_ms']-t['start_ms'] > 2700 for t in l['syllables'])]
    priority = windows[:1] if lines[0]['start_ms'] > 3500 else []
    for start, end in list(dict.fromkeys(priority + list(reversed(windows + focused))))[:8]:
        if abs(audio[start*16:end*16]).max() < .015:
            continue
        result = model.transcribe(audio[start*16:end*16], language=lang, verbose=None,
                                  temperature=0, condition_on_previous_text=False, fp16=False)
        words = [(w.word, start+round(w.start*1000), start+round(w.end*1000), float(w.probability or 0))
                 for seg in result.segments for w in seg.words if key(w.word)]
        revised = recover(lines, words, duration, references)
        if revised is not lines:
            inserted = 0 if revised[1] is lines[0] else next(i+1 for i,l in enumerate(lines) if revised[i] is not l)
            section = revised[inserted]
            if any(a['end_ms'] > b['start_ms'] and b['start_ms'] < section['end_ms']
                   and a['end_ms'] > section['start_ms']
                   and possible_choir(lead, choir, b['start_ms'], a['end_ms'])
                   for a,b in zip(lines, lines[1:])):
                continue
            if revised[-1] is not lines[-1]:
                sustain(audio, revised[-1])
            lines = revised
            break
    if lines == source['lines']:
        return
    output = dict(source, lines=lines, originalSha256=hashlib.sha256(raw).hexdigest())
    with tempfile.NamedTemporaryFile('w', encoding='utf8', dir=directory, delete=False) as stream:
        tmp = Path(stream.name)
        json.dump(output, stream, ensure_ascii=False)
    try:
        os.link(tmp, target)
    finally:
        tmp.unlink(missing_ok=True)
