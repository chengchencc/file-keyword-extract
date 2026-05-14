from __future__ import annotations

import asyncio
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
        self._ocr = PaddleOCR(lang="ch", use_textline_orientation=True)
        self._initialized = True

    async def recognize(self, image_path: str) -> list[dict[str, Any]]:
        """
        Run OCR on an image. Returns list of text blocks with coordinates.

        Each block: {"text": str, "bbox": [[x1,y1],[x2,y2],[x3,y3],[x4,y4]], "confidence": float}
        """
        self._ensure_initialized()

        # PaddleOCR is synchronous; run in thread pool
        result = await asyncio.to_thread(self._ocr.ocr, image_path, cls=True)

        blocks: list[dict[str, Any]] = []
        if not result or not result[0]:
            return blocks

        for line in result[0]:
            bbox = line[0]
            text, confidence = line[1]
            blocks.append({
                "text": text,
                "bbox": [[int(p[0]), int(p[1])] for p in bbox],
                "confidence": float(confidence),
            })

        return blocks


# Singleton
ocr_service = OcrService()
