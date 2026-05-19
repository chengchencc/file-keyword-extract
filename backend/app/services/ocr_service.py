from __future__ import annotations

import asyncio
import tempfile
from pathlib import Path
from typing import Any


class OcrService:
    """
    PaddleOCR wrapper for text detection and recognition.

    Returns structured results with text, bounding boxes, and confidence scores.
    Initialization is deferred and cached to avoid loading the model at import time.
    """

    def __init__(self):
        self._ocr = None
        self._initialized = False

    def _ensure_initialized(self):
        if self._initialized:
            return
        try:
            from paddleocr import PaddleOCR
        except ImportError:
            raise RuntimeError(
                "PaddleOCR is not installed. Install with: pip install paddleocr"
            )
        self._ocr = PaddleOCR(
            use_angle_cls=True,
            lang="ch",
            show_log=False,
        )
        self._initialized = True

    async def recognize(self, image_path: str) -> list[dict[str, Any]]:
        """
        Run OCR on an image. Returns list of text blocks with coordinates.

        Each block: {"text": str, "bbox": [[x1,y1],[x2,y2],[x3,y3],[x4,y4]], "confidence": float}
        """
        self._ensure_initialized()

        file_path = self._ensure_image(image_path)

        raw = await asyncio.to_thread(
            self._ocr.ocr, file_path,
        )

        blocks: list[dict[str, Any]] = []
        if raw and raw[0]:
            for line in raw[0]:
                bbox, (text, confidence) = line
                if not text:
                    continue
                blocks.append({
                    "text": text,
                    "bbox": [[int(p[0]), int(p[1])] for p in bbox],
                    "confidence": round(float(confidence), 4),
                })

        return blocks

    def _ensure_image(self, file_path: str) -> str:
        """Convert PDF to a temp PNG if needed; otherwise return path unchanged.
        PaddleOCR cannot read PDFs directly."""
        ext = Path(file_path).suffix.lower()
        if ext != ".pdf":
            return file_path

        import pypdfium2 as pdfium

        pdf = pdfium.PdfDocument(file_path)
        page = pdf[0]
        bitmap = page.render(scale=2)
        pil_image = bitmap.to_pil()
        tmp = tempfile.NamedTemporaryFile(suffix=".png", delete=False)
        pil_image.save(tmp.name, "PNG")
        return tmp.name


# Singleton
ocr_service = OcrService()
