"""Cópia portátil não destrutiva de projetos legados já concluídos."""
import hashlib
import json
import os
import re
import shutil
import tempfile
from pathlib import Path

from project_reuse import _safe_file


def projects_dir(root):
    root = Path(root)
    if not root.is_dir() or root.is_symlink() or getattr(root, 'is_junction', lambda: False)():
        raise ValueError('A pasta da biblioteca está indisponível ou redirecionada.')
    current = root
    for part in ('DoReMiFode Studio', 'projetos'):
        current = current / part
        if current.is_symlink() or getattr(current, 'is_junction', lambda: False)():
            raise ValueError('A pasta da biblioteca não pode ser redirecionada.')
        current.mkdir(exist_ok=True)
    return current


def publish(root, job, youtube_id=None, cache_root=None):
    job = Path(job)
    manifest_path = _safe_file(job, 'manifest.json')
    manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    if manifest.get('schemaVersion') != 1 or manifest.get('status') != 'completed':
        raise ValueError('Somente projetos concluídos podem ser salvos na biblioteca.')
    if not re.fullmatch(r'[a-f0-9]{32}', job.name):
        raise ValueError('Identificador do projeto inválido.')
    if youtube_id:
        if not re.fullmatch(r'[A-Za-z0-9_-]{11}', youtube_id):
            raise ValueError('Identificador do vídeo inválido.')
        expected = (Path(cache_root) / f'{youtube_id}.wav').resolve(strict=True)
        if Path(manifest.get('source', '')).resolve() != expected:
            raise ValueError('A origem do projeto não corresponde ao vídeo selecionado.')
        with expected.open('rb') as stream:
            if hashlib.file_digest(stream, 'sha256').hexdigest() != manifest.get('sourceSha256'):
                raise ValueError('O áudio de origem não corresponde ao projeto.')
        manifest['portableYoutubeId'] = youtube_id
    destination_root = projects_dir(root)
    destination = destination_root / job.name
    if os.path.lexists(destination):
        raise FileExistsError('Já existe um projeto com este identificador na biblioteca; ele foi preservado.')
    assets = set()
    for name in ('stems', 'instrumentStems'):
        values = manifest.get(name, {})
        if not isinstance(values, dict):
            raise ValueError('O manifesto do projeto é inválido.')
        assets.update(values.values())
    if not assets:
        raise ValueError('O projeto não contém faixas.')
    with tempfile.TemporaryDirectory(prefix='.preparando-', dir=destination_root) as temp:
        stage = Path(temp) / 'projeto'
        stage.mkdir()
        hashes = {}
        for relative in assets:
            source = _safe_file(job, relative)
            target = stage.joinpath(*relative.split('/'))
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
            if source.stat().st_size != target.stat().st_size:
                raise OSError('A cópia de uma faixa ficou incompleta.')
            with source.open('rb') as original, target.open('rb') as copy:
                digest = hashlib.file_digest(original, 'sha256').hexdigest()
                if digest != hashlib.file_digest(copy, 'sha256').hexdigest():
                    raise OSError('A cópia de uma faixa não passou na verificação de integridade.')
                hashes[relative] = digest
        manifest['portableSha256'] = hashes
        (stage / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
        stage.rename(destination)
    return destination
