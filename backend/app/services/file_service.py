from __future__ import annotations

import uuid
from pathlib import Path

import aiofiles

from app.config import settings


async def save_upload(
    filename: str,
    content_type: str,
    content: bytes,
) -> dict:
    """Save an uploaded file to local storage. Returns file info dict."""
    ext = Path(filename).suffix or ".bin"
    file_id = str(uuid.uuid4())
    storage_name = f"{file_id}{ext}"
    storage_path = settings.storage_path / "uploads" / storage_name
    storage_path.parent.mkdir(parents=True, exist_ok=True)

    async with aiofiles.open(storage_path, "wb") as f:
        await f.write(content)

    return {
        "id": file_id,
        "original_name": filename,
        "content_type": content_type,
        "size_bytes": len(content),
        "storage_path": str(storage_path),
        "preview_url": f"/api/files/{file_id}/preview?type=original",
    }


def get_file_path(file_id: str, processed: bool = False) -> Path | None:
    """Find a file by its ID in storage. Returns the path or None."""
    uploads_dir = settings.storage_path / "uploads"
    if not uploads_dir.exists():
        return None

    if processed:
        # Look in preprocessed dir
        pp_dir = settings.storage_path / "preprocessed" / file_id
        if pp_dir.exists():
            # Return the latest processed file (from the last step)
            files = sorted(
                pp_dir.glob("*.png"),
                key=lambda p: p.stat().st_mtime,
                reverse=True,
            )
            if files:
                return files[0]
        return None

    for f in uploads_dir.iterdir():
        if f.stem.startswith(file_id):
            return f
    return None


def validate_file(filename: str, content_type: str) -> str | None:
    """Validate file type. Returns error message or None."""
    ext = Path(filename).suffix.lower().lstrip(".")
    if ext not in settings.ALLOWED_EXTENSIONS:
        return f"不支持的文件类型: .{ext}。支持: {', '.join(sorted(settings.ALLOWED_EXTENSIONS))}"
    return None
