"""Alinhamento por palavra em ambiente isolado, adaptado do projeto compartilhado."""
import argparse
import hashlib
import json
import math
import os
import re
import tempfile
from pathlib import Path


def language_for(text):
    words = set(re.findall(r'[a-záéíóúâêôãõçñ]+', text.casefold()))
    if any(char in text.casefold() for char in 'çãõêôà') or len(words & {'você', 'não', 'eu', 'meu', 'minha', 'com', 'mais'}) >= 2:
        return 'pt'
    if any(char in text for char in 'ñ¿¡'):
        return 'es'
    return 'en'


def convert_alignment(result, duration_ms):
    lines = []
    for segment in getattr(result, 'segments', None) or []:
        words = []
        for word in getattr(segment, 'words', None) or []:
            text = str(getattr(word, 'word', '') or '').strip()
            start, end = getattr(word, 'start', None), getattr(word, 'end', None)
            if not text or not isinstance(start, (int, float)) or not isinstance(end, (int, float)) or not math.isfinite(start) or not math.isfinite(end):
                continue
            start_ms, end_ms = round(start * 1000), round(end * 1000)
            if 0 <= start_ms < end_ms <= duration_ms and (not words or start_ms >= words[-1]['start_ms']):
                words.append({'text': text, 'start_ms': start_ms, 'end_ms': end_ms})
        if words:
            lines.append({'text': ' '.join(word['text'] for word in words), 'start_ms': words[0]['start_ms'], 'end_ms': words[-1]['end_ms'], 'words': words})
    return lines


def existing_alignment(directory, vocal):
    directory, vocal = Path(directory), Path(vocal)
    result_path = directory / 'palavras.json'
    with vocal.open('rb') as stream:
        vocal_hash = hashlib.file_digest(stream, 'sha256').hexdigest()
    if result_path.exists():
        existing = json.loads(result_path.read_text(encoding='utf-8'))
        if existing.get('vocalSha256') == vocal_hash and existing.get('format') == 'word' and existing.get('lines'):
            return vocal_hash, True
        raise ValueError('Já existe um alinhamento para outra versão da voz.')
    return vocal_hash, False


def voice_metrics(expected, heard):
    """Maior subsequência comum. Cada palavra reconhecida só conta uma vez."""
    from recording import normalize
    a, b = normalize(expected).split(), normalize(heard).split()
    if not a or not b or len(a) > 1200 or len(b) > 1800:
        raise ValueError('Texto insuficiente ou extenso demais para conferir a voz.')
    from array import array
    table = [array('H', [0]) * (len(b) + 1)]
    for word in a:
        prev = table[-1]
        row = array('H', [0])
        for j, other in enumerate(b):
            row.append(prev[j] + 1 if word == other else max(prev[j + 1], row[-1]))
        table.append(row)
    i, j = len(a), len(b)
    matched = table[i][j]
    pairs = [(i, j)]
    while i and j:
        if a[i-1] == b[j-1]:
            i -= 1
            j -= 1
            pairs.append((i, j))
        elif table[i-1][j] >= table[i][j-1]:
            i -= 1
        else:
            j -= 1
    pairs.append((-1, -1))
    gap = 0
    repeated = False
    for end, start in zip(pairs, pairs[1:]):
        for k, tokens in enumerate((a, b)):
            lo, hi = start[k] + 1, end[k]
            size = hi - lo
            gap = max(gap, size)
            # Em trechos distantes, diferenças de reconhecimento podem
            # coincidir com um verso curto. Exigir omissão sem substituição.
            omission = end[1-k] - start[1-k] == 1
            if size >= 4:
                phrase = tokens[lo:hi]
                adjacent = tokens[hi:hi+size] == phrase or (lo >= size and tokens[lo-size:lo] == phrase)
                if adjacent or (omission and size >= 8 and any(
                        tokens[pos:pos+size] == phrase for pos in range(len(tokens)-size+1)
                        if pos + size <= lo or pos >= hi)):
                    repeated = True
    return dict(textCoverage=matched/len(a), voiceCoverage=matched/len(b),
                longestGap=gap, unmatchedRepeat=repeated)


def align(directory, vocal, duration_ms, model):
    directory, vocal = Path(directory), Path(vocal)
    result_path = directory / 'palavras.json'
    vocal_hash, cached = existing_alignment(directory, vocal)
    if cached:
        return 'word'
    payload = json.loads((directory / 'linhas.json').read_text(encoding='utf-8'))
    source_lines = [line['text'] for line in payload.get('lines', []) if isinstance(line, dict) and isinstance(line.get('text'), str) and line['text'].strip()]
    if not source_lines:
        raise ValueError('Não há linhas para alinhar.')
    text = '\n'.join(source_lines)
    language = language_for(text)
    metrics = None
    if payload.get('verifyVoice'):
        transcript = model.transcribe(str(vocal), language=language, verbose=None,
                                      temperature=0, condition_on_previous_text=False, fp16=False)
        metrics = voice_metrics(text, transcript.text)
        if (min(metrics['textCoverage'], metrics['voiceCoverage']) < .65
                or metrics['longestGap'] >= 12 or metrics['unmatchedRepeat']):
            raise ValueError('A letra de outra gravação diverge da voz local.')
    result = model.align(str(vocal), text, language=language, original_split=True, verbose=False)
    lines = convert_alignment(result, duration_ms)
    if len(lines) < max(1, math.ceil(len(source_lines) * .4)):
        raise ValueError('O alinhamento não produziu linhas suficientes.')
    if len(lines) == len(source_lines):
        for line, original in zip(lines, source_lines):
            line['text'] = original
    output = {'schemaVersion': 1, 'format': 'word', 'status': 'candidate', 'alignedBy': 'stable-ts',
              'language': language, 'vocalSha256': vocal_hash, 'lines': lines}
    if payload.get('format') == 'plain':
        from syllable_repair import key
        output['requiresSyllables'] = len(lines) != len(source_lines) or any(
            key(original) != ''.join(key(word['text']) for word in line['words'])
            for original, line in zip(source_lines, lines))
    if metrics:
        output['voiceCheck'] = metrics
        if any(b['start_ms'] < a['end_ms'] for a, b in zip(lines, lines[1:])):
            output['requiresSyllables'] = True
    with tempfile.NamedTemporaryFile('w', encoding='utf-8', suffix='.tmp', prefix='.palavras-', dir=directory, delete=False) as stream:
        temporary = Path(stream.name)
        json.dump(output, stream, ensure_ascii=False)
    try:
        os.link(temporary, result_path)
    finally:
        temporary.unlink(missing_ok=True)
    return 'word'


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('directory', type=Path)
    parser.add_argument('vocal', type=Path)
    parser.add_argument('duration_ms', type=int)
    parser.add_argument('model_dir', type=Path)
    args = parser.parse_args()
    _, cached = existing_alignment(args.directory, args.vocal)
    if cached:
        return
    import stable_whisper
    args.model_dir.mkdir(parents=True, exist_ok=True)
    model = stable_whisper.load_model('base', device='cpu', download_root=str(args.model_dir))
    align(args.directory, args.vocal, args.duration_ms, model)


if __name__ == '__main__': main()
