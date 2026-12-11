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
    result = model.align(str(vocal), text, language=language, original_split=True, verbose=False)
    lines = convert_alignment(result, duration_ms)
    if len(lines) < max(1, math.ceil(len(source_lines) * .4)):
        raise ValueError('O alinhamento não produziu linhas suficientes.')
    if len(lines) == len(source_lines):
        for line, original in zip(lines, source_lines):
            line['text'] = original
    output = {'schemaVersion': 1, 'format': 'word', 'status': 'candidate', 'alignedBy': 'stable-ts',
              'language': language, 'vocalSha256': vocal_hash, 'lines': lines}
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
