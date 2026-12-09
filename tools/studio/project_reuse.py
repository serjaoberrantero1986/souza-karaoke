"""Encontra projetos existentes sem modificar arquivos ou criar índices."""
import hashlib
import json
from pathlib import Path, PurePosixPath, PureWindowsPath


def _safe_file(root, relative):
    if not isinstance(relative, str) or not relative or '\\' in relative or ':' in relative or '\x00' in relative:
        raise ValueError('Caminho inválido.')
    parts = relative.split('/')
    if any(part in ('', '.', '..') for part in parts) or PurePosixPath(relative).is_absolute() or PureWindowsPath(relative).drive:
        raise ValueError('Caminho inválido.')
    current = root
    for part in parts:
        current = current / part
        if current.is_symlink() or getattr(current, 'is_junction', lambda: False)():
            raise ValueError('Redirecionamento não permitido.')
    if not current.resolve().is_relative_to(root.resolve()) or not current.is_file() or current.stat().st_size <= 0:
        raise ValueError('Arquivo indisponível.')
    return current


def find_project(jobs, source, instruments, validate_audio, vocal_model, choir_model, youtube_id=None):
    """Retorna projeto completo compatível ou None; não altera nenhum projeto."""
    jobs = Path(jobs)
    if not jobs.is_dir() or jobs.is_symlink() or getattr(jobs, 'is_junction', lambda: False)():
        return None
    source_hash = None
    if source is not None:
        with Path(source).open('rb') as stream:
            source_hash = hashlib.file_digest(stream, 'sha256').hexdigest()
    try:
        directories = sorted((p for p in jobs.iterdir() if p.is_dir() and not p.is_symlink() and not getattr(p, 'is_junction', lambda: False)()), key=lambda p: p.stat().st_mtime, reverse=True)
    except OSError:
        return None
    for job in directories:
        try:
            file = _safe_file(job, 'manifest.json')
            if file.stat().st_size > 1024 * 1024:
                continue
            data = json.loads(file.read_text(encoding='utf-8'))
            if not isinstance(data, dict) or data.get('schemaVersion') != 1 or data.get('status') != 'completed':
                continue
            if source_hash is not None and data.get('sourceSha256') != source_hash:
                # A portable project may retain its decoded original after the
                # initial MP3 and its path no longer exist on this computer.
                original = data.get('stems', {}).get('Original') if isinstance(data.get('stems'), dict) else None
                hashes = data.get('portableSha256')
                if not isinstance(original, str) or not isinstance(hashes, dict) or hashes.get(original) != source_hash:
                    continue
                _safe_file(job, original)
            if source_hash is None and (not youtube_id or data.get('portableYoutubeId') != youtube_id):
                continue
            selection = data.get('selection')
            if not isinstance(selection, dict) or selection.get('startSeconds') != 0 or 'durationSeconds' not in selection or selection['durationSeconds'] is not None:
                continue
            models = {'instruments': 'htdemucs'} if instruments else {'vocals': vocal_model, 'choir': choir_model}
            if data.get('models') != models:
                continue
            if instruments:
                stems = data.get('instrumentStems')
                keys = ('vocals', 'drums', 'bass', 'other')
            else:
                stems = data.get('stems')
                keys = ('Instrumental', 'Voz principal (candidata)', 'Coral (candidato)')
            if not isinstance(stems, dict) or any(not isinstance(stems.get(key), str) for key in keys):
                continue
            hashes = data.get('portableSha256')
            if hashes is not None or data.get('portableYoutubeId'):
                if not isinstance(hashes, dict):
                    continue
                for key in keys:
                    asset = _safe_file(job, stems[key])
                    with asset.open('rb') as stream:
                        if hashes.get(stems[key]) != hashlib.file_digest(stream, 'sha256').hexdigest():
                            raise ValueError('A integridade da faixa não confere.')
            reference = validate_audio(_safe_file(job, stems[keys[0]]))
            for key in keys[1:]:
                validate_audio(_safe_file(job, stems[key]), reference)
            return job
        except (OSError, ValueError, TypeError, KeyError, json.JSONDecodeError, RuntimeError):
            continue
    return None
