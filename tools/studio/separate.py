"""Prova de separação do Studio. Nunca modifica o áudio de entrada."""
import argparse
import hashlib
import html
import importlib.metadata
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path
from uuid import uuid4

ROOT = Path(__file__).resolve().parents[2]
DATA = Path(os.environ.get('KARAOKE_STUDIO_DATA') or ROOT / '.studio-data')
MODELS = Path(os.environ.get('KARAOKE_STUDIO_MODELS') or DATA / 'models')
BIN = Path(os.environ.get('KARAOKE_STUDIO_BIN') or DATA / 'bin')


def run(command):
    environment = os.environ.copy()
    environment["PATH"] = str(BIN) + os.pathsep + environment.get("PATH", "")
    subprocess.run(command, check=True, env=environment)


def prepare_ffmpeg():
    import imageio_ffmpeg
    binary = BIN / ("ffmpeg.exe" if os.name == "nt" else "ffmpeg")
    if not binary.exists():
        if os.environ.get('KARAOKE_STUDIO_BIN'):
            raise FileNotFoundError('O mecanismo de áudio instalado está incompleto.')
        binary.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(imageio_ffmpeg.get_ffmpeg_exe(), binary)
    return str(binary)


def validate_audio(path, reference=None):
    import soundfile as sf
    info = sf.info(path)
    if info.frames <= 0 or info.samplerate != 44100 or info.channels != 2:
        raise ValueError(f"Formato de áudio inesperado: {path.name}")
    if reference and abs(info.frames - reference.frames) > 441:
        raise ValueError(f"Duração divergente: {path.name}. Revisão necessária.")
    return info


def separate(source, destination, model, names):
    destination.mkdir()
    run([sys.executable, "-c", "from audio_separator.utils.cli import main; main()", str(source),
         "--model_filename", model, "--output_dir", str(destination),
         "--model_file_dir", str(MODELS), "--output_format", "WAV",
         "--sample_rate", "44100", "--use_soundfile",
         "--custom_output_names", json.dumps(names)])
    outputs = {key: destination / f"{name}.wav" for key, name in names.items()}
    for path in outputs.values():
        if not path.is_file():
            raise RuntimeError(f"O modelo não produziu a faixa esperada: {path.name}")
    return outputs


def process(source, vocal_model, choir_model, start=0, duration=None, instruments=False):
    source = source.resolve(strict=True)
    if source.suffix.lower() not in {".mp3", ".wav", ".flac"}:
        raise ValueError("Escolha um arquivo MP3, WAV ou FLAC.")
    if start < 0 or (duration is not None and duration <= 0):
        raise ValueError("O início deve ser positivo ou zero, e a duração maior que zero.")
    job = DATA / "jobs" / uuid4().hex
    job.mkdir(parents=True)
    manifest = {"schemaVersion": 1, "status": "processing", "source": str(source),
                "models": {"vocals": vocal_model, "choir": choir_model} if not instruments else {"instruments": "htdemucs"},
                "quality": "pending_listening_review", "stems": {},
                "selection": {"startSeconds": start, "durationSeconds": duration}}
    started = time.monotonic()

    def save():
        temporary = job / "manifest.tmp"
        temporary.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
        temporary.replace(job / "manifest.json")

    save()
    print(f"Projeto: {job}", flush=True)
    try:
        manifest["engineVersion"] = importlib.metadata.version("audio-separator")
        with source.open("rb") as stream:
            manifest["sourceSha256"] = hashlib.file_digest(stream, "sha256").hexdigest()
        original = job / "original.wav"
        selection = ["-ss", str(start)] + (["-t", str(duration)] if duration is not None else [])
        run([prepare_ffmpeg(), "-nostdin", "-v", "error", "-i", str(source), *selection,
             "-ar", "44100", "-ac", "2", "-c:a", "pcm_s24le", str(original)])
        reference = validate_audio(original)
        manifest["modelSha256"] = {}
        if instruments:
            from instruments import separate_instruments, MODEL
            stems, digest = separate_instruments(original, job / "instrumentos")
            manifest["modelSha256"][MODEL] = digest
            labels = {"vocals": "Voz", "drums": "Bateria", "bass": "Baixo", "other": "Outros instrumentos"}
            tracks = {"Original": original, **{labels[key]: stems[key] for key in labels}}
            for path in stems.values():
                validate_audio(path, reference)
            manifest["instrumentStems"] = {key: path.relative_to(job).as_posix() for key, path in stems.items()}
        else:
            print("Separando instrumental e vozes...", flush=True)
            first = separate(original, job / "vozes", vocal_model,
                             {"Vocals": "vozes", "Instrumental": "instrumental"})
            for path in first.values():
                validate_audio(path, reference)
            print("Separando voz principal e coral...", flush=True)
            second = separate(first["Vocals"], job / "coral", choir_model,
                              {"Vocals": "voz-principal", "Instrumental": "coral"})
            for path in second.values():
                validate_audio(path, reference)
            for model in (vocal_model, choir_model):
                model_path = MODELS / model
                if model_path.is_file():
                    with model_path.open("rb") as stream:
                        manifest["modelSha256"][model] = hashlib.file_digest(stream, "sha256").hexdigest()
            tracks = {"Original": original, "Instrumental": first["Instrumental"],
                      "Voz principal e coral": first["Vocals"],
                      "Voz principal (candidata)": second["Vocals"],
                      "Coral (candidato)": second["Instrumental"]}
        manifest["stems"] = {label: path.relative_to(job).as_posix() for label, path in tracks.items()}
        manifest.update(status="completed", durationSeconds=reference.duration,
                        elapsedSeconds=round(time.monotonic() - started, 2))
        cards = "".join(f'<section><h2>{html.escape(label)}</h2><audio controls preload="metadata" src="{path.relative_to(job).as_posix()}"></audio></section>'
                        for label, path in tracks.items())
        (job / "comparar.html").write_text(
            '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>Studio — comparação de faixas</title><style>body{background:#14141b;color:#eee;font:18px system-ui;max-width:800px;margin:24px auto;padding:16px}section{background:#252530;padding:16px;margin:16px 0;border-radius:16px}audio{width:100%}</style>'
            '<h1>Comparação de faixas</h1><p>' + html.escape(source.name) + '</p>'
            '<p>A separação precisa de revisão auditiva. Confira vazamento de voz, preservação do coral, artefatos e sincronização. Ouça uma faixa por vez.</p>' + cards + '</html>', encoding="utf-8")
        print(f"Abra para comparar: {job / 'comparar.html'}", flush=True)
    except (Exception, KeyboardInterrupt) as error:
        manifest.update(status="cancelled" if isinstance(error, KeyboardInterrupt) else "failed",
                        error=str(error), elapsedSeconds=round(time.monotonic() - started, 2))
        raise
    finally:
        save()
    return job


def main():
    parser = argparse.ArgumentParser(description="Separar uma música para revisão no Studio.")
    parser.add_argument("audio", type=Path, nargs="?")
    parser.add_argument("--youtube-id", help="Identificador do vídeo selecionado.")
    parser.add_argument("--library", type=Path, help="Pasta escolhida para preservar os projetos.")
    parser.add_argument("--lyrics-title", help="Título da música para pesquisa de letra.")
    parser.add_argument("--lyrics-artist", help="Artista da música para pesquisa de letra.")
    parser.add_argument("--track-seconds", type=float)
    parser.add_argument("--vocal-model", default="UVR-MDX-NET-Inst_HQ_3.onnx")
    parser.add_argument("--choir-model", default="UVR_MDXNET_KARA_2.onnx")
    parser.add_argument("--start", type=float, default=0, help="Início do trecho, em segundos.")
    parser.add_argument("--duration", type=float, help="Duração do trecho; omitido processa até o final.")
    parser.add_argument("--instruments", action="store_true", help="Separar voz, bateria, baixo e outros instrumentos.")
    parser.add_argument("--references", type=Path, help="Pasta das quatro faixas do Moises para comparação no mixer.")
    args = parser.parse_args()
    if args.references and not args.instruments:
        parser.error("Use --references junto com --instruments.")
    if bool(args.audio) == bool(args.youtube_id):
        parser.error("Escolha um arquivo local ou uma música online.")
    from project_reuse import find_project
    library_jobs = None
    if args.library:
        if not args.library.is_dir():
            raise ValueError('A pasta da biblioteca não está disponível. Reconecte-a e tente novamente.')
        from portable_library import projects_dir
        library_jobs = projects_dir(args.library)
    job = None
    reused = False
    if args.youtube_id and library_jobs and args.start == 0 and args.duration is None and not args.references:
        print("Procurando projeto já preparado...", flush=True)
        job = find_project(library_jobs, None, args.instruments, validate_audio, args.vocal_model, args.choir_model, args.youtube_id)
        reused = bool(job)
    check_lyrics = args.lyrics_title and not args.instruments and args.start == 0 and args.duration is None
    results = None
    if check_lyrics:
        from lyrics_pipeline import cached_candidate, preflight, save_candidate, preparation_candidate
        lyrics_root = args.library / 'DoReMiFode Studio' / 'letras' if args.library else DATA / 'lyrics'

        def check(seconds):
            nonlocal results
            if results is None:
                print("Buscando letra sincronizada...", flush=True)
            results, reason = preflight(args.lyrics_title, args.lyrics_artist or '', seconds, results)
            if reason:
                print(f"LetraDiagnostico: {reason}", flush=True)
                print("LetraStatus: blocked", flush=True)
            return not reason

    if args.youtube_id and not job:
        from youtube_source import prepare, VIDEO_ID
        if check_lyrics and VIDEO_ID.fullmatch(args.youtube_id) and not (DATA / 'youtube-sources' / f'{args.youtube_id}.wav').is_file():
            if not check(args.track_seconds):
                return
        args.audio = prepare(args.youtube_id)
    if args.start == 0 and args.duration is None and not args.references:
        if not job:
            print("Procurando projeto já preparado...", flush=True)
            if library_jobs:
                job = find_project(library_jobs, args.audio, args.instruments, validate_audio, args.vocal_model, args.choir_model)
            if not job:
                job = find_project(DATA / "jobs", args.audio, args.instruments, validate_audio, args.vocal_model, args.choir_model)
            reused = bool(job)
    if check_lyrics:
        if job:
            existing = json.loads((job / 'manifest.json').read_text(encoding='utf-8'))
            digest, seconds = existing['sourceSha256'], existing['durationSeconds']
        else:
            import soundfile as sf
            with args.audio.open('rb') as stream:
                digest = hashlib.file_digest(stream, 'sha256').hexdigest()
            try:
                seconds = sf.info(args.audio).duration
            except (OSError, RuntimeError):
                seconds = args.track_seconds
        _, cached = cached_candidate(lyrics_root, digest, args.lyrics_title, args.lyrics_artist)
        if not cached and not check(seconds):
            return
    if not job:
        job = process(args.audio, args.vocal_model, args.choir_model, args.start, args.duration, args.instruments)
    if library_jobs and job.parent.resolve() != library_jobs.resolve() and args.start == 0 and args.duration is None and not args.references:
        from portable_library import publish
        print("Salvando projeto na biblioteca...", flush=True)
        try:
            job = publish(args.library, job, args.youtube_id, DATA / 'youtube-sources')
        except (OSError, ValueError) as error:
            print(f"Falha ao salvar na biblioteca: {error}", flush=True)
            raise
    if check_lyrics:
        try:
            manifest = json.loads((job / 'manifest.json').read_text(encoding='utf-8'))
            if results is not None:
                lyrics = save_candidate(lyrics_root, manifest, args.lyrics_title, args.lyrics_artist or '',
                                        lambda title, artist, duration: preparation_candidate(results, title, artist, duration),
                                        references=results)
            else:
                lyrics = save_candidate(lyrics_root, manifest, args.lyrics_title, args.lyrics_artist or '')
            precision = lyrics['precision']
            diagnostic = 'lyrics-uncertain' if precision == 'none' else ''
            if precision in ('line', 'plain'):
                lyrics_python = Path(os.environ.get('KARAOKE_LYRICS_PYTHON') or (ROOT / '.studio-venv-lyrics' / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')))
                vocal_name = manifest.get('stems', {}).get('Voz principal e coral')
                if lyrics_python.is_file() and vocal_name:
                    diagnostic = 'alignment-failed'
                    from project_reuse import _safe_file
                    vocal = _safe_file(job, vocal_name)
                    print("Sincronizando palavras da letra...", flush=True)
                    environment = os.environ.copy()
                    environment['PATH'] = str(BIN) + os.pathsep + environment.get('PATH', '')
                    try:
                        result = subprocess.run([str(lyrics_python), '-u', str(ROOT / 'tools/studio/lyrics_align.py'), lyrics['directory'], str(vocal), str(round(manifest['durationSeconds'] * 1000)), str(MODELS / 'whisper')], env=environment)
                        if result.returncode == 0:
                            precision = 'word'
                            diagnostic = ''
                    except OSError:
                        pass  # Preserve the line-level candidate for a later retry.
                else:
                    diagnostic = 'alignment-unavailable'
            if precision == 'word':
                syllable_config = DATA / 'syllable-runtime.json'
                if (syllable_config.is_file() or os.environ.get('KARAOKE_PACKAGED_RUNTIME')) and lyrics_python.is_file():
                    print('Sincronizando sílabas da letra...', flush=True)
                    try:
                        subprocess.run([str(lyrics_python), '-u', str(ROOT / 'tools/studio/syllable_prepare.py'), lyrics['directory'], str(vocal), str(round(manifest['durationSeconds'] * 1000)), str(syllable_config), str(MODELS / 'whisper'), str(job)], env=environment, timeout=1860, check=True)
                    except (OSError, subprocess.SubprocessError, ValueError):
                        print('Sincronização por palavra mantida.', flush=True)
                print(f"LetraDiretorio: {lyrics['directory']}", flush=True)
            if diagnostic:
                print(f"LetraDiagnostico: {diagnostic}", flush=True)
            print(f"LetraStatus: {precision}", flush=True)
        except Exception:
            print("LetraDiagnostico: lyrics-error", flush=True)
            print("LetraStatus: error", flush=True)
    if reused:
        print("Reutilizando projeto já preparado.", flush=True)
    print(f"Projeto: {job}", flush=True)
    if args.instruments and (args.references or (not reused and not library_jobs)):
        from build_mixer import build
        print(f"Mixer preparado: {build(job, args.references)}", flush=True)


if __name__ == "__main__":
    main()
