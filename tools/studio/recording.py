"""Identificação conservadora da gravação a partir dos dados da fila."""
import math
import re
import unicodedata
from dataclasses import dataclass
from enum import Enum


def normalize(value):
    text = unicodedata.normalize('NFD', value if isinstance(value, str) else '').casefold()
    return ' '.join(re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in text if not unicodedata.combining(c))).split())


def valid_duration(value):
    return type(value) in (int, float) and 0 < value < math.inf


UNKNOWN = {'', 'youtube', 'arquivo local', 'desconhecido'}
CHANNEL_SUFFIX = re.compile(
    r'(?:\s*[-–—|]\s*Topic(?:\s+Release)?|(?:\s*[-–—|]\s*|\s+)(?:canal\s+oficial|official(?:\s+channel)?|oficial|vevo)|VEVO)$',
    re.I)


def clean_artist(value):
    name = value.strip() if isinstance(value, str) else ''
    while name:
        shorter = CHANNEL_SUFFIX.sub('', name).strip()
        if not shorter or shorter == name:
            break
        name = shorter
    return name


def artist_key(value):
    # Preserva a conjunção para distinguir "A & B" de "A B".
    return normalize(clean_artist(value).replace('&', ' e '))


SEPARATOR = re.compile(r'\s+[-–—|]\s+')
GROUP = re.compile(r'\s*[\[(]([^\[\]()]+)[\])]')
LIVE = re.compile(r'\b(?:ao vivo|live|en vivo|com (?:a )?plateia|com (?:o )?publico)\b', re.I)
VERSIONS = {
    'live': LIVE.pattern,
    'acoustic': r'\b(?:acoustic|acustic[oa]|unplugged)\b',
    'remix': r'\bremix\b', 'cover': r'\bcover\b',
    'instrumental': r'\binstrumental\b', 'karaoke': r'\bkaraoke\b',
    'slowed': r'\bslowed\b', 'sped-up': r'\bsped ?up\b',
    'demo': r'\bdemo\b', 'radio-edit': r'\bradio edit\b',
}
PROMO = re.compile(r'(?:(?:official|oficial|music|video|audio|clipe|videoclipe|lyrics?|letra|hd|4k) ?)+$')


@dataclass(frozen=True)
class Recording:
    original: str
    title: str
    artist: str
    duration: float | None
    versions: tuple[str, ...]
    details: tuple[str, ...]
    event: str
    venue: str


class Match(Enum):
    UNCERTAIN = 'uncertain'
    COMPOSITION_ONLY = 'composition-only'
    COMPATIBLE_RECORDING = 'compatible-recording'


def _edition(song):
    """Mantém nomes de DVD, remixes e demais qualificadores específicos."""
    labels = set()
    for detail in song.details:
        key = normalize(detail)
        live = LIVE.search(key)
        if live:
            # Compara local separadamente e conserva o nome do evento.
            key = key[:live.start()].strip()
        key = key.removeprefix('dvd ').strip()
        if key and key != 'dvd' and not any(re.fullmatch(p, key) for p in VERSIONS.values()):
            labels.add(key)
    return labels


def classify_match(requested, candidate):
    """Compatibilidade por metadados, sem afirmar identidade do áudio."""
    title, artist = normalize(requested.title), artist_key(requested.artist)
    if not title or not artist or title != normalize(candidate.title) or artist != artist_key(candidate.artist):
        return Match.UNCERTAIN
    if (requested.duration is None or candidate.duration is None
            or abs(requested.duration - candidate.duration) > 3
            or requested.versions != candidate.versions
            or normalize(requested.venue) != normalize(candidate.venue)):
        return Match.COMPOSITION_ONLY
    left, right = _edition(requested), _edition(candidate)
    # Um local coincidente permite omitir o nome do evento, mas nunca contradizê-lo.
    if left != right and (not normalize(requested.venue) or (left and right)):
        return Match.COMPOSITION_ONLY
    return Match.COMPATIBLE_RECORDING


def identify(title, artist, duration=None):
    original = title if isinstance(title, str) else ''
    title = re.sub(r'\.(?:mp3|flac|wav)$', '', original.strip(), flags=re.I)
    artist = clean_artist(artist)
    if normalize(artist) in UNKNOWN:
        artist = ''
    versions, details = set(), []

    def descriptor(label):
        key = normalize(label)
        tags = [name for name, pattern in VERSIONS.items() if re.search(pattern, key)]
        if tags or key.startswith('dvd '):
            versions.update(tags)
            details.append(label.strip())
            return True
        return bool(tags or PROMO.fullmatch(key) or key in ('studio version', 'versao de estudio'))

    # Só interpretar qualificadores delimitados. "Live Forever" é um título.
    if GROUP.sub('', title).strip():
        title = GROUP.sub(lambda m: '' if descriptor(m[1]) else m[0], title).strip()
    # A remoção de um grupo como "- [DVD Ao Vivo ...]" pode deixar separadores.
    title = re.sub(r'(?:\s+[-–—|])+$', '', title)
    parts = SEPARATOR.split(title)
    channel = artist_key(artist).replace(' ', '')
    if len(parts) > 1 and channel and artist_key(parts[0]).replace(' ', '') == channel:
        artist = clean_artist(parts.pop(0))
    elif len(parts) > 1 and channel and artist_key(parts[-1]).replace(' ', '') == channel:
        artist = clean_artist(parts.pop())
    elif len(parts) > 1 and not artist and (len(parts) > 2 or not any(
            re.fullmatch(pattern, normalize(parts[-1])) for pattern in VERSIONS.values())):
        artist = clean_artist(parts.pop(0))
    while len(parts) > 1 and descriptor(parts[-1]):
        parts.pop()
    title = ' - '.join(parts).strip()
    event = venue = ''
    for label in details:
        match = LIVE.search(label)
        if match:
            event = label[:match.start()].strip(' -')
            venue = re.sub(r'^(?:no|na|em|at|in|from)\s+', '', label[match.end():].strip(' -'), flags=re.I)
            break
    return Recording(original, title, artist, duration if valid_duration(duration) else None,
                     tuple(sorted(versions)), tuple(dict.fromkeys(details)), event, venue)
