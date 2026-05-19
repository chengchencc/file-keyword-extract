"""Strategy B: PaddleOCR first, then pass text+coordinates to LLM models for structured extraction."""

from __future__ import annotations

import asyncio
from typing import Any

from app.models.schemas import FieldDef
from app.services.models.base import BaseModelAdapter
from app.services.ocr_service import ocr_service


async def execute_ocr_strategy(
    image_path: str,
    fields: list[FieldDef],
    adapters: list[BaseModelAdapter],
) -> tuple[dict[str, dict[str, Any]], list[dict[str, Any]]]:
    """
    Run PaddleOCR on the image, then pass OCR results (text + bbox + confidence)
    to each model adapter for contextual understanding and field extraction.
    Returns (model_results, ocr_blocks) tuple.
    """
    # Step 1: OCR (shared across all models)
    ocr_blocks = await ocr_service.recognize(image_path)

    if not ocr_blocks:
        return {a.model_name: {"_error": "OCR produced no text"} for a in adapters}, ocr_blocks

    # Step 2: Parallel extraction from each model
    async def _call_one(adapter: BaseModelAdapter):
        try:
            result = await adapter.extract_from_ocr_text(ocr_blocks, fields)
            return adapter.model_name, result
        except Exception as e:
            return adapter.model_name, {"_error": str(e)}

    tasks = [_call_one(a) for a in adapters]
    results_list = await asyncio.gather(*tasks)
    return dict(results_list), ocr_blocks
