"""Strategy A: Direct vision recognition — send image directly to multimodal models."""

from __future__ import annotations

import asyncio
from typing import Any

from app.models.schemas import FieldDef
from app.services.models.base import BaseModelAdapter


async def execute_vision_strategy(
    image_path: str,
    fields: list[FieldDef],
    adapters: list[BaseModelAdapter],
) -> dict[str, dict[str, Any]]:
    """
    Execute vision extraction in parallel across all model adapters.
    Returns {model_name: {field_key: value, ...}, ...}
    """
    async def _call_one(adapter: BaseModelAdapter):
        try:
            result = await adapter.extract_with_vision(image_path, fields)
            return adapter.model_name, result
        except Exception as e:
            return adapter.model_name, {"_error": str(e)}

    tasks = [_call_one(a) for a in adapters]
    results_list = await asyncio.gather(*tasks)
    return dict(results_list)
