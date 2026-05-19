"""Main extraction orchestrator: coordinates preprocessing, model execution, and resolution."""

from __future__ import annotations

from app.models.schemas import (
    ExtractionMode,
    ExtractionRequest,
    ExtractionResult,
    FieldDef,
)
from app.services.extraction import ocr_strategy, vision_strategy
from app.services.extraction.resolver import resolve
from app.services.models.base import get_adapter
from app.services.preprocessing.pipeline import run_preprocess_pipeline


async def run_extraction(
    image_path: str,
    fields: list[FieldDef],
    request: ExtractionRequest,
    api_keys: dict[str, str],
) -> ExtractionResult:
    """
    Full extraction pipeline:
    1. Preprocess image
    2. Execute selected strategy (vision or OCR+LLM) across chosen models
    3. Resolve model outputs into consensus fields
    """

    # Preprocessing
    preprocess_result = await run_preprocess_pipeline(
        file_id=request.file_id,
        source_path=image_path,
        options=request.preprocess,
    )
    working_image = preprocess_result.processed_path

    # Build model adapters
    adapters = [get_adapter(name, api_keys) for name in request.models]

    # Execute extraction
    if request.mode == ExtractionMode.VISION:
        raw_results = await vision_strategy.execute_vision_strategy(
            working_image, fields, adapters
        )
        ocr_blocks = None
    else:
        raw_results, ocr_blocks = await ocr_strategy.execute_ocr_strategy(
            working_image, fields, adapters
        )

    # Resolve
    resolved = resolve(raw_results, fields)

    return ExtractionResult(
        file_id=request.file_id,
        mode=request.mode,
        models_used=request.models,
        resolved=resolved,
        raw=raw_results,
        ocr_result=ocr_blocks,
    )
