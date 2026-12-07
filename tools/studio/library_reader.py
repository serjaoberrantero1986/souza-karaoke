"""Leitura isolada e somente leitura de pacotes da biblioteca proposta v1."""
from __future__ import annotations

import hashlib
import json
import os
import re
from datetime import datetime
from pathlib import Path, PurePosixPath, PureWindowsPath

ASSET_EXTENSIONS = {
    'instrumental': {'.wav', '.mp3', '.flac', '.m4a'},
    'leadVocal': {'.wav', '.mp3', '.flac', '.m4a'},
    'backingVocal': {'.wav', '.mp3', '.flac', '.m4a'},
    'lyricsOriginal': {'.json'}, 'lyricsRevised': {'.json'},
    'lyricsRepairReport': {'.json'}, 'pitchReference': {'.json'},
}
PACKAGE_STATES = {'processing', 'ready', 'partial', 'failed', 'cancelled'}
ASSET_STATES = {'ready', 'candidate', 'unavailable'}


def _is_link(path: Path) -> bool:
    return path.is_symlink() or bool(getattr(path, 'is_junction', lambda: False)())


def _asset_path(root: Path, value: str) -> Path:
    if not isinstance(value, str) or not value or '\\' in value or '\x00' in value or ':' in value:
        raise ValueError('Caminho de recurso inválido.')
    posix, windows = PurePosixPath(value), PureWindowsPath(value)
    if posix.is_absolute() or windows.is_absolute() or windows.drive or any(part in {'.', '..'} for part in value.split('/')):
        raise ValueError('O recurso deve permanecer dentro do pacote.')
    current = root
    for part in posix.parts:
        current = current / part
        if _is_link(current):
            raise ValueError('Links e pontos de redirecionamento não são aceitos.')
    if not current.resolve().is_relative_to(root.resolve()):
        raise ValueError('O recurso deve permanecer dentro do pacote.')
    return current


def _timestamp(value: object) -> bool:
    if not isinstance(value, str) or not value.endswith('Z'):
        return False
    try:
        datetime.fromisoformat(value[:-1] + '+00:00')
        return True
    except ValueError:
        return False


def read_package(directory: str | Path) -> dict:
    """Retorna classificação, manifesto quando legível e problemas, sem escrever."""
    root = Path(directory)
    result = {'classification': 'invalid', 'path': str(root), 'manifest': None, 'issues': []}
    issues = result['issues']
    if _is_link(root) or not root.is_dir():
        issues.append('Pasta do pacote ausente ou redirecionada.')
        return result
    manifest = root / 'manifesto.json'
    if _is_link(manifest):
        issues.append('O manifesto não pode ser um link.')
        return result
    try:
        if manifest.stat().st_size > 1024 * 1024:
            raise ValueError('Manifesto excede 1 MB.')
        data = json.loads(manifest.read_text(encoding='utf-8'))
    except (OSError, UnicodeError, json.JSONDecodeError, ValueError) as exc:
        issues.append(f'Manifesto indisponível ou inválido: {type(exc).__name__}.')
        return result
    if not isinstance(data, dict):
        issues.append('Manifesto deve conter um objeto.')
        return result
    result['manifest'] = data
    version = data.get('schemaVersion')
    if isinstance(version, int) and not isinstance(version, bool) and version > 1:
        result['classification'] = 'unsupported'
        issues.append('Versão futura da biblioteca não é suportada.')
        return result
    if version != 1 or isinstance(version, bool):
        issues.append('Versão do manifesto inválida.')
    for field in ('id', 'title', 'artist'):
        if not isinstance(data.get(field), str) or not data[field].strip():
            issues.append(f'Campo {field} ausente ou inválido.')
    duration = data.get('durationMs')
    if not isinstance(duration, int) or isinstance(duration, bool) or duration <= 0:
        issues.append('Duração inválida.')
    for field in ('createdAt', 'updatedAt'):
        if not _timestamp(data.get(field)):
            issues.append(f'Data {field} inválida.')
    source = data.get('source')
    if not isinstance(source, dict) or not isinstance(source.get('type'), str) or source.get('type') not in {'local', 'youtube'}:
        issues.append('Origem inválida.')
    elif 'sha256' in source and (not isinstance(source['sha256'], str) or not re.fullmatch(r'[0-9a-fA-F]{64}', source['sha256'])):
        issues.append('Hash da origem inválido.')
    state = data.get('status')
    if not isinstance(state, str) or state not in PACKAGE_STATES:
        issues.append('Estado do pacote inválido.')
    assets = data.get('assets')
    if not isinstance(assets, dict):
        issues.append('Recursos inválidos.')
        return result
    missing = False
    for name, item in assets.items():
        if name not in ASSET_EXTENSIONS or not isinstance(item, dict) or not isinstance(item.get('status'), str) or item.get('status') not in ASSET_STATES:
            issues.append(f'Recurso {name} inválido ou desconhecido.')
            continue
        if item['status'] == 'unavailable':
            if 'path' in item:
                issues.append(f'Recurso indisponível {name} não deve indicar arquivo.')
            continue
        try:
            asset = _asset_path(root, item.get('path'))
            if asset.suffix.lower() not in ASSET_EXTENSIONS[name]:
                raise ValueError('Extensão incompatível.')
            if not asset.is_file() or asset.stat().st_size <= 0:
                missing = True
                issues.append(f'Recurso {name} ausente ou vazio.')
                continue
            if 'sha256' in item:
                expected = item['sha256']
                if not isinstance(expected, str) or not re.fullmatch(r'[0-9a-fA-F]{64}', expected):
                    raise ValueError('Hash inválido.')
                with asset.open('rb') as stream:
                    digest = hashlib.file_digest(stream, 'sha256').hexdigest()
                if digest.lower() != expected.lower():
                    missing = True
                    issues.append(f'Integridade do recurso {name} não confere.')
        except (ValueError, OSError) as exc:
            issues.append(f'Recurso {name}: {exc}')
    if state == 'ready' and (not isinstance(assets.get('instrumental'), dict) or assets['instrumental'].get('status') != 'ready'):
        issues.append('Pacote pronto precisa de instrumental disponível.')
        missing = True
    if issues:
        result['classification'] = 'partial' if missing and all('ausente ou vazio' in issue or 'não confere' in issue or 'precisa de instrumental' in issue for issue in issues) else 'invalid'
    else:
        result['classification'] = state
    return result


def scan_library(directory: str | Path) -> dict:
    """Lista pacotes v1 sem importar, migrar ou alterar quaisquer dados."""
    root = Path(directory)
    songs = root / 'musicas'
    if _is_link(root) or _is_link(songs) or not root.is_dir() or not songs.is_dir():
        return {'available': False, 'packages': [], 'issues': ['Biblioteca ou pasta musicas indisponível ou redirecionada.']}
    try:
        packages = [read_package(item) for item in sorted(songs.iterdir(), key=lambda p: os.fsdecode(p.name).casefold()) if item.is_dir() or _is_link(item)]
        return {'available': True, 'packages': packages, 'issues': []}
    except OSError:
        return {'available': False, 'packages': [], 'issues': ['Não foi possível ler a biblioteca.']}
