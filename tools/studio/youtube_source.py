"""Busca e prepara áudio para o Studio, adaptado do projeto compartilhado.

O cache contém somente entradas convertidas e verificadas. Não altera arquivos
existentes e não usa nomes fornecidos pelo serviço como caminhos locais.
"""
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

from separate import DATA, prepare_ffmpeg, validate_audio

VIDEO_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")
NOISE = re.compile(r"karaok[eê]|\bcover\b|\bremix\b|\blive\b|ao vivo|acoustic|ac[uú]stic[oa]|slowed|sped[ -]?up", re.I)


def search(query):
    import yt_dlp
    query = query.strip()
    if not query or len(query) > 200:
        raise ValueError("Digite o nome da música ou do artista.")
    options = {"quiet": True, "no_warnings": True, "extract_flat": True,
               "skip_download": True, "ignoreerrors": True, "socket_timeout": 15}
    with yt_dlp.YoutubeDL(options) as ydl:
        info = ydl.extract_info(f"ytsearch16:{query} official audio", download=False)
    results = []
    seen = set()
    for item in (info or {}).get("entries") or []:
        if not item:
            continue
        video_id = item.get("id", "")
        if not VIDEO_ID.fullmatch(video_id) or video_id in seen or item.get("live_status") == "is_live":
            continue
        duration = item.get("duration") or 0
        if duration and not 45 <= duration <= 900:
            continue
        title = item.get("title") or "Sem título"
        artist = item.get("uploader") or item.get("channel") or "YouTube"
        score = (30 if "- topic" in artist.lower() else 0) + (20 if re.search(r"official audio|áudio oficial", title, re.I) else 0) - (50 if NOISE.search(title) else 0)
        results.append((score, {"id": video_id, "title": title, "artist": artist}))
        seen.add(video_id)
    results.sort(key=lambda item: item[0], reverse=True)
    return [item for _, item in results[:8]]


def prepare(video_id):
    if not VIDEO_ID.fullmatch(video_id):
        raise ValueError("Identificador de vídeo inválido.")
    import yt_dlp
    root = DATA / "youtube-sources"
    root.mkdir(parents=True, exist_ok=True)
    final = root / f"{video_id}.wav"
    if final.is_file():
        try:
            validate_audio(final)
            print("Áudio já preparado; reutilizando arquivo salvo.", flush=True)
            return final
        except Exception:
            raise RuntimeError("O áudio salvo está inválido; revise o arquivo antes de continuar.")
    with tempfile.TemporaryDirectory(prefix=f"{video_id}-", dir=root) as work:
        folder = Path(work)
        def progress(update):
            if update.get("status") == "downloading":
                total = update.get("total_bytes") or update.get("total_bytes_estimate")
                if total:
                    print(f"Baixando áudio: {min(100, int(100 * update.get('downloaded_bytes', 0) / total))}%", flush=True)
        options = {"format": "bestaudio/best", "outtmpl": str(folder / "entrada.%(ext)s"),
                   "noplaylist": True, "quiet": True, "no_warnings": True, "noprogress": True,
                   "socket_timeout": 30, "progress_hooks": [progress]}
        print("Obtendo áudio selecionado…", flush=True)
        with yt_dlp.YoutubeDL(options) as ydl:
            info = ydl.extract_info(f"https://www.youtube.com/watch?v={video_id}", download=True)
            source = Path(ydl.prepare_filename(info))
        if not source.is_file():
            raise RuntimeError("O áudio não foi encontrado após o download.")
        print("Convertendo áudio…", flush=True)
        converted = folder / "convertido.wav"
        subprocess.run([prepare_ffmpeg(), "-nostdin", "-v", "error", "-i", str(source),
                        "-ar", "44100", "-ac", "2", "-c:a", "pcm_s24le", str(converted)], check=True)
        validate_audio(converted)
        # Hard link publishes atomically without overwriting a concurrent result.
        try:
            os.link(converted, final)
        except FileExistsError:
            validate_audio(final)
    return final


if __name__ == "__main__":
    import sys
    try:
        print(json.dumps(search(sys.argv[1]), ensure_ascii=False))
    except Exception:
        print("Não foi possível buscar músicas. Verifique a conexão e o mecanismo do Studio.", file=sys.stderr)
        sys.exit(1)
