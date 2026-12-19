"""Optional syllable alignment; preserves original lyrics and word-level fallback."""
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import unicodedata
from pathlib import Path

from lyrics_align import language_for
from syllable_repair import repair


def normalized(text):
    return ''.join(c for c in unicodedata.normalize('NFKD', text.casefold()) if c.isalnum())


def build_candidate(raw, source, previous, duration_ms, vocal_hash, source_hash):
    raw = repair(raw, previous)
    rows = raw.get('alignment', {}).get('lines', [])
    original = source.get('lines', [])
    if len(rows) != len(original) or not rows:
        raise ValueError('O alinhamento silábico não preservou todas as linhas.')
    lines = []
    for index, (row, source_line) in enumerate(zip(rows, original)):
        if row.get('source_index') != index or row.get('text') != source_line.get('text'):
            raise ValueError('O alinhamento silábico alterou o texto original.')
        tokens = row.get('tokens', [])
        if not tokens or normalized(row['text']) != ''.join(normalized(item.get('text', '')) for item in tokens):
            raise ValueError('O alinhamento silábico não preservou as palavras.')
        converted = []
        for token in tokens:
            start, end = token.get('start_ms'), token.get('end_ms')
            if not isinstance(start, int) or not isinstance(end, int) or not 0 <= start < end <= duration_ms:
                raise ValueError('O alinhamento silábico contém tempos inválidos.')
            converted.append({'text': token['text'], 'start_ms': start, 'end_ms': end, **({'timing_source': token['timing_source']} if token.get('timing_source') else {})})
        lines.append({'text': row['text'], 'start_ms': min(t['start_ms'] for t in converted), 'end_ms': max(t['end_ms'] for t in converted), 'words': [], 'syllables': converted})
    return {'schemaVersion': 1, 'format': 'word', 'precision': 'syllable-candidate', 'status': 'candidate', 'vocalSha256': vocal_hash, 'sourceLinesSha256': source_hash, 'lines': lines}


def short_path(path):
    if os.name != 'nt':
        return str(path)
    import ctypes
    size = ctypes.windll.kernel32.GetShortPathNameW(str(path), None, 0)
    if not size:
        return str(path)
    buffer = ctypes.create_unicode_buffer(size)
    return buffer.value if ctypes.windll.kernel32.GetShortPathNameW(str(path), buffer, size) else str(path)


def prepare(directory, vocal, duration_ms, config_file):
    directory, vocal = Path(directory), Path(vocal)
    target = directory / 'silabas.json'
    source_file, words_file = directory / 'linhas.json', directory / 'palavras.json'
    source_bytes = source_file.read_bytes()
    source_hash = hashlib.sha256(source_bytes).hexdigest()
    with vocal.open('rb') as stream:
        vocal_hash = hashlib.file_digest(stream, 'sha256').hexdigest()
    if target.exists():
        saved = json.loads(target.read_text(encoding='utf8'))
        if saved.get('vocalSha256') == vocal_hash and saved.get('sourceLinesSha256') == source_hash:
            return
        raise ValueError('Já existe outra versão silábica para esta música.')
    packaged = os.environ.get('KARAOKE_PACKAGED_RUNTIME')
    if packaged:
        base = Path(packaged)
        config = {'python': str(base / 'python' / 'syllables' / 'python.exe'), 'model': str(base / 'syllable' / 'model'), 'nltk': str(base / 'syllable' / 'nltk_data'), 'espeakLibrary': str(base / 'syllable' / 'espeak' / 'eSpeak NG' / 'libespeak-ng.dll'), 'languageModel': str(base / 'syllable' / 'lid.176.ftz')}
    else:
        config = json.loads(Path(config_file).read_text(encoding='utf-8-sig'))
    source = json.loads(source_bytes)
    previous = json.loads(words_file.read_text(encoding='utf8'))
    text = '\n'.join(line['text'] for line in source['lines'])
    language = language_for(text)
    env = os.environ.copy()
    env.update({'PYTHONUTF8': '1', 'NLTK_DATA': config['nltk'], 'PHONEMIZER_ESPEAK_LIBRARY': config['espeakLibrary'], 'ECHORA_KARA_LID_MODEL': short_path(Path(config['languageModel']))})
    env['PATH'] = str(Path(config['espeakLibrary']).parent) + os.pathsep + env.get('PATH', '')
    with tempfile.TemporaryDirectory(prefix='doremifode-silabas-') as temp:
        temp = Path(temp)
        (temp / 'letra.txt').write_text(text, encoding='utf8')
        command = [config['python'], '-m', 'echora_kara.inference.cli', '--path_io', str(temp), '--input_audio', str(vocal.resolve()), '--input_text', 'letra.txt', '--model', 'yohane', '--hf_model_path', config['model'], '--label_rules', 'v3-sung', '--lang', language, '--head_correct', '0', '--tail_correct', '0', '--timing_offset_ms', '0', '--min_token_ms', '100', '--min_letter_ms', '40', '--duration_pace_ratio', '0.9', '--vocal_activity_weight', '2.0', '--exact_frame_clock', '--blank_free_tokens', '--background_decoding']
        subprocess.run(command, env=env, check=True, timeout=1800, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        raw = json.loads((temp / 'o.alignment.json').read_text(encoding='utf8'))
        candidate = build_candidate(raw, source, previous, duration_ms, vocal_hash, source_hash)
    with tempfile.NamedTemporaryFile('w', encoding='utf8', suffix='.tmp', prefix='.silabas-', dir=directory, delete=False) as stream:
        temporary = Path(stream.name)
        json.dump(candidate, stream, ensure_ascii=False)
    try:
        os.link(temporary, target)
    finally:
        temporary.unlink(missing_ok=True)


if __name__ == '__main__':
    prepare(sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4])
    if len(sys.argv) > 5:
        try:
            from lyric_integrity import check
            check(sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[5], *sys.argv[6:7])
        except Exception as error:
            print('Revisão indisponível. Sincronização original preservada.', type(error).__name__)
