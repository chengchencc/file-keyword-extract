from __future__ import annotations

import uuid
from pathlib import Path

from app.config import settings
from app.models.schemas import PreprocessOptions, PreprocessResult
from app.services.preprocessing import corrector, detector, enhancer


async def run_preprocess_pipeline(
    file_id: str,
    source_path: str,
    options: PreprocessOptions,
) -> PreprocessResult:
    if not options.enabled:
        return PreprocessResult(
            file_id=file_id,
            original_path=source_path,
            processed_path=source_path,
            thumbnail_url="",
        )

    preprocess_dir = Path(settings.storage_path) / "preprocessed" / file_id
    preprocess_dir.mkdir(parents=True, exist_ok=True)

    current_path = _ensure_image(source_path, preprocess_dir)

    metrics: dict = {}

    if options.detect_document:
        step_id = str(uuid.uuid4())[:8]
        out_path = str(preprocess_dir / f"detected_{step_id}.png")
        result = detector.detect_document(current_path, out_path)
        if result.get("detected"):
            current_path = out_path
        metrics["detect"] = result

    if options.correct_skew:
        step_id = str(uuid.uuid4())[:8]
        out_path = str(preprocess_dir / f"corrected_{step_id}.png")
        result = corrector.correct_skew(current_path, out_path)
        if result.get("corrected"):
            current_path = out_path
        metrics["correct"] = result

    if options.enhance_contrast:
        step_id = str(uuid.uuid4())[:8]
        out_path = str(preprocess_dir / f"enhanced_{step_id}.png")
        result = enhancer.enhance_contrast(current_path, out_path)
        if result.get("enhanced"):
            current_path = out_path
        metrics["enhance"] = result

    return PreprocessResult(
        file_id=file_id,
        original_path=source_path,
        processed_path=current_path,
        thumbnail_url=f"/api/files/{file_id}/preview?type=processed",
        metrics=_sanitize(metrics),
    )


def _sanitize(obj):            # type: ignore[no-untyped-def]
    """Recursively convert numpy scalars to Python-native types for JSON serialization."""
    import numpy as np

    if isinstance(obj, (np.integer,)):
        return int(obj)
    if isinstance(obj, (np.floating,)):
        return float(obj)
    if isinstance(obj, np.ndarray):
        return obj.tolist()
    if isinstance(obj, dict):
        return {k: _sanitize(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [_sanitize(v) for v in obj]
    return obj


def _ensure_image(file_path: str, work_dir: Path) -> str:
    """Convert PDF to image if needed; otherwise return the path unchanged.

    OpenCV cannot read PDFs, so PDF pages are rasterised with Pillow.
    """
    ext = Path(file_path).suffix.lower()
    if ext != ".pdf":
        return file_path

    out_path = str(work_dir / "_page_1.png")
    _pdf_to_image(file_path, out_path)
    return out_path


def _pdf_to_image(pdf_path: str, target_path: str) -> None:
    import pypdfium2 as pdfium

    pdf = pdfium.PdfDocument(pdf_path)
    page = pdf[0]
    bitmap = page.render(scale=2)
    pil_image = bitmap.to_pil()
    pil_image.save(target_path, "PNG")
