"""Busca e alinhamento isolados, adaptados do motor do projeto compartilhado.

Os resultados são candidatos; o projeto de áudio e quaisquer letras anteriores
nunca são sobrescritos. A busca não inventa letra quando não encontra candidato.
"""
import hashlib
import json
import re
import tempfile
from recording import Match, classify_match, identify, normalize, valid_duration
import urllib.parse
import urllib.request
from pathlib import Path

TIMESTAMP = re.compile(r'^\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]')


def song_identity(title, artist):
    song = identify(title, artist)
    return song.title, song.artist


def _legacy_identity(title, artist):
    """Preserva a chave de projetos preparados antes da P02."""
    title = re.sub(r'\s*[\[(](?:official.*?|audio.*?|lyrics?|lyric video|video oficial)[\])]', '', title, flags=re.I).strip()
    artist = re.sub(r'\s*-\s*Topic(?:\s+Release)?$', '', artist, flags=re.I).strip()
    if ' - ' in title:
        left, right = title.split(' - ', 1)
        if normalize(artist) in ('', 'youtube', 'arquivo local') or normalize(artist) in normalize(left):
            artist, title = left.strip(), right.strip()
    return title, artist


def lyric_content(item, duration):
    lrc = item.get('syncedLyrics')
    if isinstance(lrc, str) and len(lrc) <= 200000:
        lines = parse_lines(lrc, round(duration * 1000))
        if lines:
            return 'line', lrc, lines
    plain = item.get('plainLyrics')
    if isinstance(plain, str) and len(plain) <= 200000:
        lines = []
        for row in plain.splitlines():
            text = row.strip()
            if not text or re.fullmatch(r'\[[^\]]+\]', text):
                continue
            if TIMESTAMP.match(text):
                return None
            if any(c.isalnum() for c in text):
                lines.append({'text': text})
        if lines:
            return 'plain', plain, lines
    return None


def select_candidate(items, title, artist, duration_seconds):
    """Somente gravações compatíveis podem fornecer tempos nesta etapa."""
    requested = identify(title, artist, duration_seconds)
    matches = []
    for item in items:
        if not isinstance(item, dict) or item.get('instrumental') is True:
            continue
        candidate = identify(item.get('trackName'), item.get('artistName'), item.get('duration'))
        if classify_match(requested, candidate) is not Match.COMPATIBLE_RECORDING:
            continue
        exact = bool(requested.details and tuple(map(normalize, requested.details)) == tuple(map(normalize, candidate.details)))
        content = lyric_content(item, duration_seconds)
        if not content:
            continue
        matches.append(((exact, content[0] == 'line', -abs(candidate.duration - duration_seconds)), item))
    return max(matches, key=lambda pair: pair[0])[1] if matches else None


def alternative_text(item):
    """Retira inclusive tempos de palavras e expande refrões com vários horários."""
    for field in ('plainLyrics', 'syncedLyrics'):
        raw = item.get(field)
        if not isinstance(raw, str) or len(raw) > 200000:
            continue
        rows = []
        for row in raw.splitlines():
            row = row.strip()
            if not row or re.fullmatch(r'\[[^\]]+\]', row):
                continue
            stamps = re.match(r'(?:\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]\s*)+', row)
            if stamps:
                row = row[stamps.end():]
            row = re.sub(r'<\d{1,3}:\d{2}(?:[.:]\d{1,3})?>', '', row).strip()
            if re.search(r'[\[<]\d+:', row):
                rows = []
                break
            if normalize(row):
                rows.append((stamps.group().count('[') if stamps else 0, row, stamps))
        # Limita também o tamanho expandido de refrões com múltiplos horários.
        if (sum(max(1, count) for count, _, _ in rows) > 500
                or sum(max(1, count) * (len(row) + 1) for count, row, _ in rows) > 200000):
            continue
        if any(count > 1 for count, _, _ in rows):
            if not all(count for count, _, _ in rows):
                continue
            ordered = []
            for _, row, stamps in rows:
                for stamp in re.findall(r'\[[^]]+\]', stamps.group()):
                    minutes, seconds, fraction = TIMESTAMP.match(stamp).groups()
                    ordered.append(((int(minutes), int(seconds), int((fraction or '').ljust(3, '0'))), row))
            lines = [row for _, row in sorted(ordered, key=lambda pair: pair[0])]
        else:
            lines = [row for _, row, _ in rows]
        if 3 <= len(lines) <= 500 and 12 <= sum(len(normalize(row).split()) for row in lines) <= 1200:
            return '\n'.join(lines)
    return None


def preparation_candidate(items, title, artist, duration):
    direct = select_candidate(items, title, artist, duration)
    if direct or not valid_duration(duration):
        return direct
    song = identify(title, artist, duration)
    excluded = {'instrumental', 'karaoke', 'cover'}
    if excluded.intersection(song.versions):
        return None
    options = []
    for item in items:
        if not isinstance(item, dict) or item.get('instrumental'):
            continue
        other = identify(item.get('trackName'), item.get('artistName'), item.get('duration'))
        if (classify_match(song, other) is not Match.COMPOSITION_ONLY
                or not other.duration or excluded.intersection(other.versions)):
            continue
        text = alternative_text(item)
        if text:
            options.append(((song.versions != other.versions, abs(duration - other.duration)),
                            {**item, 'plainLyrics': text, 'syncedLyrics': None}))
    return min(options, key=lambda pair: pair[0])[1] if options else None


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


def queries(song):
    """Simplifica apenas a consulta, nunca a identidade usada para validar."""
    alternate = re.sub(r'\s*&\s*', ' e ', song.artist) if '&' in song.artist else re.sub(
        r'\s+e\s+', ' & ', song.artist, flags=re.I)
    short = re.split(r'\s+(?:[(\[]\s*)?(?:feat(?:uring)?|ft|part(?:icipação)?(?:\s+especial)?)\.?\s+',
                     song.title, maxsplit=1, flags=re.I)[0].rstrip(' -–—|')
    short = re.sub(r'\s+(?:[-–—|]\s*)?(?:official (?:music )?(?:video|audio)|(?:clipe|vídeo|áudio) oficial)$',
                   '', short, flags=re.I).strip() or song.title
    seen = set()
    for name, title in ((song.artist, song.title), (alternate, song.title),
                        (song.artist, short), (alternate, short), ('', short)):
        query = ' '.join(f'{name} {title}'.split())
        if query.casefold() not in seen:
            seen.add(query.casefold())
            yield query


class SearchResults(list):
    """Guarda as consultas restantes até confirmar a duração do áudio."""
    def __init__(self, song):
        super().__init__()
        self.pending = queries(song)
        self.ids = set()

    def include(self, rows):
        for row in rows:
            identifier = row.get('id')
            if isinstance(identifier, int):
                if identifier in self.ids:
                    continue
                self.ids.add(identifier)
            elif row in self:
                continue
            self.append(row)


def lookup(text):
    query = urllib.parse.urlencode({'q': text})
    request = urllib.request.Request(f'https://lrclib.net/api/search?{query}', headers={'User-Agent': 'DoReMiFode/1.0'})
    with urllib.request.urlopen(request, timeout=12) as response:
        body = response.read(2_000_001)
    if len(body) > 2_000_000:
        raise ValueError('Resposta de letras excede o limite.')
    data = json.loads(body.decode('utf-8'))
    if not isinstance(data, list) or any(not isinstance(row, dict) for row in data):
        raise ValueError('Resposta de letras inválida.')
    return data


def search_lrclib(title, artist, duration_seconds):
    results, reason = preflight(title, artist, duration_seconds)
    if reason == 'lyrics-service':
        raise OSError('Serviço de letras indisponível.')
    return preparation_candidate(results, title, artist, duration_seconds) if results else None


def preflight(title, artist, duration=None, results=None):
    """Retém a resposta apenas neste pedido. Sem duração, adia a seleção."""
    song = identify(title, artist, duration)
    if not normalize(song.title) or not normalize(song.artist):
        return None, 'lyrics-uncertain'
    if results is None:
        results = SearchResults(song)
    if isinstance(results, SearchResults):
        while not results or (song.duration is not None and not select_candidate(results, title, artist, duration)):
            query = next(results.pending, None)
            if query is None:
                break
            try:
                results.include(lookup(query))
            except (OSError, ValueError, OverflowError, EOFError):
                return None, 'lyrics-service'
    if not results:
        return None, 'lyrics-not-found'
    if song.duration is None:
        return results, ''
    candidate = preparation_candidate(results, title, artist, duration)
    if not candidate:
        return None, 'lyrics-uncertain'
    return results, ''


def cached_candidate(root, source_hash, title, artist):
    song = identify(title, artist)
    title, artist = _legacy_identity(song.original, artist if isinstance(artist, str) else '')
    identity = hashlib.sha256(f'{source_hash}\0{normalize(title)}\0{normalize(artist)}'.encode()).hexdigest()
    root = Path(root)
    if root.is_symlink() or getattr(root, 'is_junction', lambda: False)():
        raise ValueError('A pasta de letras está redirecionada.')
    target = root / identity
    if target.is_dir() and not target.is_symlink():
        metadata = json.loads((target / 'metadata.json').read_text(encoding='utf-8'))
        original = 'original.txt' if metadata.get('precision') == 'plain' else 'original.lrc'
        if metadata.get('sourceSha256') == source_hash and (target / original).is_file() and (target / 'linhas.json').is_file():
            return target, {**metadata, 'directory': str(target)}
        raise ValueError('A letra salva precisa ser revisada.')
    return target, None


def reference_pairs(items, song, lines):
    """Só pares vizinhos relevantes, sem tempos ou novas consultas."""
    anchors = {normalize(line['text']) for line in lines}
    pairs = []
    for item in items:
        if not isinstance(item, dict) or item.get('instrumental'):
            continue
        other = identify(item.get('trackName'), item.get('artistName'), item.get('duration'))
        if (classify_match(song, other) is Match.UNCERTAIN
                or {'cover', 'instrumental', 'karaoke'}.intersection(other.versions)):
            continue
        rows = (alternative_text(item) or '').splitlines()
        for a, b in zip(rows, rows[1:]):
            if (normalize(a) in anchors) == (normalize(b) in anchors):
                continue
            if len(a)+len(b) <= 300 and [a,b] not in pairs:
                pairs.append([a,b])
                if len(pairs) == 32:
                    return pairs
    return pairs


def save_candidate(root, manifest, title, artist, fetch=search_lrclib, references=()):
    """Salva letra LRC e estrutura por linha em diretório próprio e imutável."""
    source_hash = manifest.get('sourceSha256', '')
    duration = manifest.get('durationSeconds')
    if not re.fullmatch(r'[a-fA-F0-9]{64}', source_hash) or not valid_duration(duration):
        raise ValueError('Projeto sem identidade ou duração válida.')
    song = identify(title, artist, duration)
    root = Path(root)
    root.mkdir(parents=True, exist_ok=True)
    target, cached = cached_candidate(root, source_hash, title, artist)
    if cached:
        return cached
    if not normalize(song.artist) or not normalize(song.title):
        return {'status': 'not-found', 'precision': 'none'}
    candidate = preparation_candidate([fetch(song.original, song.artist, duration)], song.original, song.artist, duration)
    if not candidate:
        return {'status': 'not-found', 'precision': 'none'}
    content = lyric_content(candidate, duration)
    if not content:
        return {'status': 'not-found', 'precision': 'none'}
    precision, original, lines = content
    metadata = {'schemaVersion': 1, 'status': 'candidate', 'precision': precision, 'source': 'LRCLIB',
                'sourceSha256': source_hash, 'title': song.title, 'artist': song.artist,
                'originalTitle': song.original, 'versions': list(song.versions), 'durationSeconds': duration,
                'versionDetails': list(song.details), 'event': song.event, 'venue': song.venue,
                'candidateId': candidate.get('id'), 'candidateDurationSeconds': candidate.get('duration')}
    payload = {'format': precision, 'lines': lines}
    pairs = reference_pairs(references, song, lines)
    if pairs:
        payload['references'] = pairs
    other = identify(candidate.get('trackName'), candidate.get('artistName'), candidate.get('duration'))
    if classify_match(song, other) is Match.COMPOSITION_ONLY:
        payload['verifyVoice'] = True
        metadata['match'] = Match.COMPOSITION_ONLY.value
        metadata['candidateTitle'] = other.original
    with tempfile.TemporaryDirectory(prefix='.letra-', dir=root) as temp:
        stage = Path(temp) / 'resultado'; stage.mkdir()
        filename = 'original.txt' if precision == 'plain' else 'original.lrc'
        (stage / filename).write_text(original, encoding='utf-8', newline='')
        (stage / 'linhas.json').write_text(json.dumps(payload, ensure_ascii=False), encoding='utf-8')
        (stage / 'metadata.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding='utf-8')
        stage.rename(target)
    return {**metadata, 'directory': str(target)}
