"""Inventário local de leitura para o ensaio W05 na OCI Ampere A1.

Não instala dependências, não abre mídia e não envia dados pela rede.
"""

import argparse
import importlib.metadata
import json
import os
import platform
import shutil
import sys
from pathlib import Path


PACKAGES = ("audio-separator", "onnxruntime", "torch", "torchaudio", "soundfile", "imageio-ffmpeg", "stable-ts", "openai-whisper")
MODELS = ("UVR-MDX-NET-Inst_HQ_3.onnx", "UVR_MDXNET_KARA_2.onnx")


def memory_bytes():
    if sys.platform.startswith("linux"):
        values = {}
        for line in Path("/proc/meminfo").read_text(encoding="ascii").splitlines():
            key, _, value = line.partition(":")
            if key in {"MemTotal", "MemAvailable"}:
                values[key] = int(value.strip().split()[0]) * 1024
        return values.get("MemTotal"), values.get("MemAvailable")
    if sys.platform == "win32":
        import ctypes

        class MemoryStatus(ctypes.Structure):
            _fields_ = [
                ("length", ctypes.c_ulong), ("memory_load", ctypes.c_ulong),
                ("total_phys", ctypes.c_ulonglong), ("avail_phys", ctypes.c_ulonglong),
                ("total_page_file", ctypes.c_ulonglong), ("avail_page_file", ctypes.c_ulonglong),
                ("total_virtual", ctypes.c_ulonglong), ("avail_virtual", ctypes.c_ulonglong),
                ("avail_extended_virtual", ctypes.c_ulonglong),
            ]

        status = MemoryStatus()
        status.length = ctypes.sizeof(status)
        if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(status)):
            return status.total_phys, status.avail_phys
    return None, None


def installed_versions():
    result = {}
    for package in PACKAGES:
        try:
            result[package] = importlib.metadata.version(package)
        except importlib.metadata.PackageNotFoundError:
            result[package] = None
    return result


def main():
    parser = argparse.ArgumentParser(description="Inventário sem alterações para a W05.")
    parser.add_argument("--models", type=Path, help="Diretório dos modelos já instalados; somente metadados dos dois modelos usados.")
    args = parser.parse_args()
    total, available = memory_bytes()
    disk = shutil.disk_usage(Path.cwd())
    models = None
    if args.models is not None:
        models = {}
        for name in MODELS:
            model = args.models / name
            models[name] = model.stat().st_size if model.is_file() else None
    report = {
        "schemaVersion": 1,
        "os": platform.system(),
        "architecture": platform.machine(),
        "python": platform.python_version(),
        "libc": list(platform.libc_ver()),
        "logicalCpuCount": os.cpu_count(),
        "memoryTotalBytes": total,
        "memoryAvailableBytes": available,
        "diskFreeBytes": disk.free,
        "packages": installed_versions(),
        "modelsBytes": models,
        "ffmpegOnPath": shutil.which("ffmpeg") is not None,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
