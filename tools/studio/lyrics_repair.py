"""Reanálise conservadora de palavras atrasadas; não modifica arquivos de entrada."""
from __future__ import annotations

import argparse
import copy
import json
import math
import re
import unicodedata
from pathlib import Path
from typing import Callable

Aligner = Callable[[int, int, str, str], list[dict]]
VocalActivity = Callable[[int, int], float]


def _text(value: str) -> str:
    return ''.join(c for c in unicodedata.normalize('NFKD', value).casefold() if c.isalnum())


def _valid_word(word: dict, duration_ms: int) -> bool:
    start, end = word.get('start_ms'), word.get('end_ms')
    return (isinstance(start, (int, float)) and not isinstance(start, bool)
            and isinstance(end, (int, float)) and not isinstance(end, bool)
            and math.isfinite(start) and math.isfinite(end)
            and 0 <= start < end <= duration_ms and isinstance(word.get('text'), str))


def repair_lyrics(payload: dict, duration_ms: int, align: Aligner, activity: VocalActivity,
                  language: str, *, gap_ms: int = 3000, activity_threshold: float = 0.015) -> tuple[dict, dict]:
    """Return a copy and an audit report; activity returns RMS for a time window.

    A suspicious gap is only an invitation to review, not proof of an error.
    Vocal energy at the old start normally preserves it. A collision with the
    following line permits reanalysis, but is only evidence, not proof.
    """
    if not isinstance(payload, dict) or not isinstance(payload.get('lines'), list) or duration_ms <= 0:
        raise ValueError('Letra ou duração inválida.')
    if not isinstance(language, str) or not re.fullmatch(r'[a-z]{2}', language):
        raise ValueError('Informe o idioma com duas letras, como pt ou en.')
    result = copy.deepcopy(payload)
    report = {'version': 1, 'method': 'short_window_forced_alignment', 'language': language,
              'duration_ms': duration_ms, 'attempts': []}
    for index, line in enumerate(result['lines']):
        if not isinstance(line, dict) or not isinstance(line.get('words'), list):
            continue
        words = line['words']
        if len(words) < 2 or not all(isinstance(w, dict) and _valid_word(w, duration_ms) for w in words):
            continue
        if any(words[i]['start_ms'] < words[i-1]['start_ms'] for i in range(1, len(words))):
            continue
        gap = words[-1]['start_ms'] - words[-2]['end_ms']
        if gap < gap_ms:
            continue
        item = {'line': index + 1, 'status': 'mantida', 'old_gap_ms': gap,
                'old_last': [words[-1]['start_ms'], words[-1]['end_ms']]}
        report['attempts'].append(item)
        # A clearly audible start at the original time may represent a real pause.
        try:
            level = float(activity(int(words[-1]['start_ms']), int(min(duration_ms, words[-1]['start_ms'] + 250))))
            if not math.isfinite(level) or level < 0:
                raise ValueError('medição inválida')
            item['old_start_rms'] = round(level, 6)
            following = result['lines'][index + 1] if index + 1 < len(result['lines']) else None
            following_words = following.get('words', []) if isinstance(following, dict) else []
            next_start = following_words[0].get('start_ms') if following_words and isinstance(following_words[0], dict) else None
            collision = (isinstance(next_start, (int, float)) and math.isfinite(next_start)
                         and abs(next_start - words[-1]['start_ms']) <= 250)
            item['next_line_collision'] = collision
            if level >= activity_threshold and not collision:
                item['reason'] = 'atividade vocal no tempo original; possível pausa legítima'
                continue
            start = max(0, int(words[0]['start_ms'] - 700))
            end = min(duration_ms, int(max(words[-2]['end_ms'] + 4500, start + 6000)), int(line.get('end_ms', duration_ms)))
            if end <= start:
                item['reason'] = 'janela inválida'
                continue
            item['window_ms'] = [start, end]
            candidate = align(start, end, line.get('text', ''), language)
            if not isinstance(candidate, list) or len(candidate) != len(words):
                item['reason'] = 'quantidade de palavras diferente'
                continue
            if any(not isinstance(w, dict) or _text(w.get('text', '')) != _text(old['text']) for old, w in zip(words, candidate)):
                item['reason'] = 'texto divergente'
                continue
            if not all(_valid_word(w, duration_ms) and start <= w['start_ms'] and w['end_ms'] <= end for w in candidate):
                item['reason'] = 'tempos fora da janela'
                continue
            if any(candidate[i]['start_ms'] < candidate[i-1]['start_ms'] or candidate[i]['end_ms'] < candidate[i-1]['end_ms'] for i in range(1, len(candidate))):
                item['reason'] = 'tempos fora de ordem'
                continue
            new_gap = candidate[-1]['start_ms'] - candidate[-2]['end_ms']
            if new_gap >= gap or abs(candidate[0]['start_ms'] - words[0]['start_ms']) > 1200:
                item['reason'] = 'resultado não reduz a lacuna ou desloca o início da frase'
                continue
            if float(activity(int(candidate[-1]['start_ms']), int(min(duration_ms, candidate[-1]['start_ms'] + 250)))) < activity_threshold:
                item['reason'] = 'sem atividade vocal suficiente no novo início'
                continue
            if index and candidate[0]['start_ms'] < result['lines'][index-1].get('start_ms', 0):
                item['reason'] = 'início anterior à frase precedente'
                continue
            if index + 1 < len(result['lines']) and candidate[-1]['end_ms'] > result['lines'][index+1].get('start_ms', duration_ms):
                item['reason'] = 'fim posterior à frase seguinte'
                continue
            line['words'] = [{**old, 'start_ms': new['start_ms'], 'end_ms': new['end_ms']} for old, new in zip(words, candidate)]
            line['start_ms'], line['end_ms'] = candidate[0]['start_ms'], candidate[-1]['end_ms']
            item.update(status='corrigida', new_gap_ms=new_gap,
                        new_last=[candidate[-1]['start_ms'], candidate[-1]['end_ms']])
        except Exception as exc:
            item['reason'] = f'reanálise indisponível: {type(exc).__name__}'
    # raw_lrc é preservado como fonte original; somente lines contém a revisão.
    report['raw_lrc_note'] = 'O campo raw_lrc permanece como fonte original; as correções estão em lines.'
    return result, report


def main() -> None:
    parser = argparse.ArgumentParser(description='Reanalisar possíveis palavras atrasadas em uma letra sincronizada.')
    parser.add_argument('lyrics', type=Path)
    parser.add_argument('voice', type=Path)
    parser.add_argument('--language', required=True, help='Idioma da letra, por exemplo pt ou en.')
    parser.add_argument('--output', required=True, type=Path, help='Novo arquivo JSON para a letra revisada.')
    parser.add_argument('--report', required=True, type=Path, help='Novo arquivo JSON com o relatório.')
    args = parser.parse_args()
    destinations = [args.output.resolve(), args.report.resolve()]
    inputs = {args.lyrics.resolve(), args.voice.resolve()}
    if len(set(destinations)) != 2 or any(p in inputs or p.exists() for p in destinations):
        parser.error('Escolha dois arquivos de saída novos e diferentes dos arquivos de entrada.')

    import librosa
    import numpy as np
    import soundfile as sf
    import stable_whisper

    payload = json.loads(args.lyrics.read_text(encoding='utf-8'))
    audio, sample_rate = sf.read(args.voice, dtype='float32', always_2d=True)
    mono = librosa.resample(audio.mean(axis=1), orig_sr=sample_rate, target_sr=16000)
    duration_ms = int(len(mono) / 16)
    model = None

    def align(start: int, end: int, text: str, language: str) -> list[dict]:
        nonlocal model
        if model is None:
            model = stable_whisper.load_model('base', device='cpu')
        result = model.align(mono[start * 16:end * 16], text, language=language, original_split=True, verbose=False)
        return [{'text': w.word.strip(), 'start_ms': round(start + w.start * 1000),
                 'end_ms': max(round(start + w.start * 1000) + 100, round(start + w.end * 1000))}
                for segment in (result.segments if result else []) for w in (segment.words or []) if (w.word or '').strip()]

    def activity(start: int, end: int) -> float:
        part = mono[start * 16:end * 16]
        return float(np.sqrt(np.mean(part ** 2))) if len(part) else 0.0

    revised, report = repair_lyrics(payload, duration_ms, align, activity, args.language)
    # Exclusive creation avoids replacing a file if one appears after validation.
    with args.output.open('x', encoding='utf-8') as output:
        json.dump(revised, output, ensure_ascii=False, indent=2)
    with args.report.open('x', encoding='utf-8') as output:
        json.dump(report, output, ensure_ascii=False, indent=2)
    print(f"Reanálise concluída: {len(report['attempts'])} frase(s) examinada(s).")


if __name__ == '__main__':
    main()
