"""Commandes locales sûres et en lecture seule pour le socle initial."""
from __future__ import annotations

import platform
from pathlib import Path


def system_info() -> dict[str, str]:
    return {"system": platform.system(), "release": platform.release(), "version": platform.version(), "machine": platform.machine(), "python": platform.python_version()}


def list_downloads(limit: int = 20) -> list[Path]:
    if limit < 1:
        raise ValueError("limit doit être supérieur ou égal à 1")
    downloads = Path.home() / "Downloads"
    if not downloads.is_dir():
        downloads = Path.home() / "Téléchargements"
    if not downloads.is_dir():
        return []
    return sorted(downloads.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True)[:limit]
