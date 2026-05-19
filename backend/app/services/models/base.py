from __future__ import annotations

import base64
import mimetypes
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Any

from app.models.schemas import FieldDef, FieldType


def image_to_base64(path: str | Path) -> tuple[str, str]:
    """Read image file and return (base64_data, media_type)."""
    path = Path(path)
    mime_type, _ = mimetypes.guess_type(str(path))
    if not mime_type or not mime_type.startswith("image/"):
        mime_type = "image/png"
    data = path.read_bytes()
    return base64.b64encode(data).decode("utf-8"), mime_type


def build_field_schema(fields: list[FieldDef]) -> dict:
    """Build a JSON schema for structured extraction from field definitions."""
    properties: dict[str, dict] = {}
    required: list[str] = []

    for f in fields:
        type_map = {
            FieldType.STRING: "string",
            FieldType.NUMBER: "number",
            FieldType.DATE: "string",
            FieldType.BOOLEAN: "boolean",
        }
        prop: dict[str, Any] = {"type": type_map[f.type], "description": f.description or f.label}
        if f.type == FieldType.DATE:
            prop["description"] += " (格式: YYYY-MM-DD)"
        properties[f.key] = prop
        required.append(f.key)

    return {
        "type": "object",
        "properties": properties,
        "required": required,
    }


def build_extraction_prompt(fields: list[FieldDef]) -> str:
    """Build the extraction prompt describing what fields to extract."""
    field_descriptions = "\n".join(
        f"- **{f.label}** (`{f.key}`): {f.description or '类型: ' + f.type.value}"
        for f in fields
    )
    return f"""请仔细分析提供的文档影像，提取以下字段信息。

提取字段:
{field_descriptions}

注意:
- 对于无法从文档中确定的字段，请将值设为 null
- 日期字段统一使用 YYYY-MM-DD 格式
- 数字字段仅保留数值，去除货币符号和单位"""


class BaseModelAdapter(ABC):
    """Abstract base for model adapters."""

    model_name: str
    provider: str
    supports_vision: bool = True
    display_order: int = 99

    @abstractmethod
    async def extract_with_vision(self, image_path: str, fields: list[FieldDef]) -> dict[str, Any]:
        """策略A: 直接传图片给视觉模型，返回 {field_key: value}."""

    @abstractmethod
    async def extract_from_ocr_text(self, ocr_blocks: list[dict], fields: list[FieldDef]) -> dict[str, Any]:
        """策略B: 传入 OCR 文字+坐标，返回 {field_key: value}."""


# Registry of available model adapters
_model_registry: dict[str, type[BaseModelAdapter]] = {}


def register_adapter(name: str):
    def decorator(cls: type[BaseModelAdapter]):
        _model_registry[name] = cls
        return cls
    return decorator


def get_available_models() -> list[dict]:
    sorted_items = sorted(
        _model_registry.items(),
        key=lambda item: item[1].display_order,
    )
    return [
        {"name": name, "provider": cls.provider, "supports_vision": cls.supports_vision}
        for name, cls in sorted_items
    ]


def get_adapter(name: str, api_keys: dict[str, str]) -> BaseModelAdapter:
    cls = _model_registry.get(name)
    if not cls:
        raise ValueError(f"Unknown model: {name}. Available: {list(_model_registry.keys())}")
    key = api_keys.get(cls.provider, "")
    return cls(api_key=key)
