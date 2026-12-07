"""Busca e alinhamento isolados, adaptados do motor do projeto compartilhado.

Os resultados são candidatos; o projeto de áudio e quaisquer letras anteriores
nunca são sobrescritos. A busca não inventa letra quando não encontra candidato.
"""
import difflib
import hashlib
import json
import re
import tempfile
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

TIMESTAMP = re.compile(r'^\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]')
VARIANT = re.compile(r'\b(live|ao vivo|acoustic|acustic[oa]|cover|remix|karaoke|instrumental|slowed|sped[ -]?up)\b')


def normalize(value):
    text = unicodedata.normalize('NFD', value if isinstance(value, str) else '').casefold()
    return ' '.join(re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in text if not unicodedata.combining(c))).split())


def song_identity(title, artist):
    title = re.sub(r'\s*[\[(](?:official.*?|audio.*?|lyrics?|lyric video|video oficial)[\])]', '', title, flags=re.I).strip()
    artist = re.sub(r'\s*-\s*Topic(?:\s+Release)?$', '', artist, flags=re.I).strip()
    if ' - ' in title:
        left, right = title.split(' - ', 1)
        if normalize(artist) in ('', 'youtube', 'arquivo local') or normalize(artist) in normalize(left):
            artist, title = left.strip(), right.strip()
    return title, artist


def select_candidate(items, title, artist, duration_seconds):
    """Exige similaridade e duração plausíveis; não garante edição correta."""
    requested_title, requested_artist = normalize(title), normalize(artist)
    if not requested_title or not requested_artist or requested_artist in ('youtube', 'arquivo local', 'desconhecido'):
        return None
    matches = []
    for item in items:
        if not isinstance(item, dict) or not isinstance(item.get('syncedLyrics'), str):
            continue
        lyric = item['syncedLyrics']
        if len(lyric) > 200000 or not any(TIMESTAMP.match(line.strip()) for line in lyric.splitlines()):
            continue
        candidate_title, candidate_artist = normalize(item.get('trackName')), normalize(item.get('artistName'))
        title_score = difflib.SequenceMatcher(None, requested_title, candidate_title).ratio()
        artist_score = difflib.SequenceMatcher(None, requested_artist, candidate_artist).ratio()
        duration = item.get('duration')
        if title_score < .72 or artist_score < .65 or not isinstance(duration, (int, float)) or isinstance(duration, bool) or abs(duration - duration_seconds) > 20:
            continue
        if not VARIANT.search(requested_title) and VARIANT.search(candidate_title):
            continue
        matches.append((title_score + artist_score - abs(duration - duration_seconds) / 100, item))
    return max(matches, key=lambda pair: pair[0])[1] if matches else None


def parse_lines(lrc, duration_ms):
    lines = []
    for raw in lrc.splitlines():
        match = TIMESTAMP.match(raw.strip())
        if not match:
            continue
        fraction = (match.group(3) or '0').ljust(3, '0')[:3]
        start = (int(match.group(1)) * 60 + int(match.group(2))) * 1000 + int(fraction)
        text = raw.strip()[match.end():].strip()
        if text and 0 <= start <= duration_ms:
            lines.append({'start_ms': start, 'text': text, 'words': []})
    lines.sort(key=lambda line: line['start_ms'])
    for index, line in enumerate(lines):
        end = lines[index + 1]['start_ms'] if index + 1 < len(lines) else duration_ms
        line['end_ms'] = max(line['start_ms'], end)
    return lines


def search_lrclib(title, artist, duration_seconds):
    query = urllib.parse.urlencode({'q': f'{artist} {title}'})
    request = urllib.request.Request(f'https://lrclib.net/api/search?{query}', headers={'User-Agent': 'DoReMiFode/1.0'})
    with urllib.request.urlopen(request, timeout=12) as response:
        body = response.read(2_000_001)
    if len(body) > 2_000_000:
        raise ValueError('Resposta de letras excede o limite.')
    data = json.loads(body.decode('utf-8'))
    return select_candidate(data if isinstance(data, list) else [], title, artist, duration_seconds)


def save_candidate(root, manifest, title, artist, fetch=search_lrclib):
    """Salva letra LRC e estrutura por linha em diretório próprio e imutável."""
    source_hash = manifest.get('sourceSha256', '')
    duration = manifest.get('durationSeconds')
    if not re.fullmatch(r'[a-fA-F0-9]{64}', source_hash) or not isinstance(duration, (float, int)) or isinstance(duration, bool) or duration <= 0:
        raise ValueError('Projeto sem identidade ou duração válida.')
    title, artist = song_identity(title, artist)
    identity = hashlib.sha256(f'{source_hash}\0{normalize(title)}\0{normalize(artist)}'.encode()).hexdigest()
    root = Path(root)
    root.mkdir(parents=True, exist_ok=True)
    if root.is_symlink() or getattr(root, 'is_junction', lambda: False)():
        raise ValueError('A pasta de letras está redirecionada.')
    target = root / identity
    if target.is_dir() and not target.is_symlink():
        metadata = json.loads((target / 'metadata.json').read_text(encoding='utf-8'))
        if metadata.get('sourceSha256') == source_hash and (target / 'original.lrc').is_file() and (target / 'linhas.json').is_file():
            return {**metadata, 'directory': str(target)}
        raise ValueError('A letra salva precisa ser revisada.')
    candidate = fetch(title, artist, duration)
    if not candidate:
        return {'status': 'not-found', 'precision': 'none'}
    lrc = candidate['syncedLyrics']
    lines = parse_lines(lrc, round(duration * 1000))
    if not lines:
        return {'status': 'not-found', 'precision': 'none'}
    metadata = {'schemaVersion': 1, 'status': 'candidate', 'precision': 'line', 'source': 'LRCLIB',
                'sourceSha256': source_hash, 'title': title, 'artist': artist,
                'candidateId': candidate.get('id'), 'candidateDurationSeconds': candidate.get('duration')}
    with tempfile.TemporaryDirectory(prefix='.letra-', dir=root) as temp:
        stage = Path(temp) / 'resultado'; stage.mkdir()
        (stage / 'original.lrc').write_text(lrc, encoding='utf-8')
        (stage / 'linhas.json').write_text(json.dumps({'format': 'line', 'lines': lines}, ensure_ascii=False), encoding='utf-8')
        (stage / 'metadata.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding='utf-8')
        stage.rename(target)
    return {**metadata, 'directory': str(target)}
