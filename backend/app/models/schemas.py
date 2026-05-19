from __future__ import annotations

import uuid
from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


# ── Field Definition ──────────────────────────────────────

class FieldType(str, Enum):
    STRING = "string"
    NUMBER = "number"
    DATE = "date"
    BOOLEAN = "boolean"


class FieldDef(BaseModel):
    key: str
    label: str
    type: FieldType = FieldType.STRING
    description: str = ""


# ── Template ──────────────────────────────────────────────

class TemplateCreate(BaseModel):
    name: str
    description: str = ""
    fields: list[FieldDef]


class Template(TemplateCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


# ── File ──────────────────────────────────────────────────

class FileInfo(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    original_name: str
    content_type: str
    size_bytes: int
    storage_path: str
    preview_url: str = ""


# ── Preprocessing ─────────────────────────────────────────

class PreprocessOptions(BaseModel):
    enabled: bool = True
    detect_document: bool = True
    correct_skew: bool = True
    enhance_contrast: bool = True


class PreprocessResult(BaseModel):
    file_id: str
    original_path: str
    processed_path: str
    thumbnail_url: str
    metrics: dict[str, Any] = {}


# ── Extraction ────────────────────────────────────────────

class ExtractionMode(str, Enum):
    VISION = "vision"
    OCR = "ocr"


class ExtractionRequest(BaseModel):
    file_id: str
    template_id: str | None = None
    custom_fields: list[FieldDef] | None = None
    mode: ExtractionMode = ExtractionMode.VISION
    models: list[str] = ["claude"]
    preprocess: PreprocessOptions = PreprocessOptions()


class ModelFieldResult(BaseModel):
    model: str
    value: Any = None
    similarity: float = 0.0


class FieldConsensus(BaseModel):
    key: str
    label: str
    resolved_value: Any = None
    confidence: float = 0.0
    need_review: bool = False
    per_model: list[ModelFieldResult] = []


class ResolvedResult(BaseModel):
    fields: list[FieldConsensus]


class ExtractionResult(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    file_id: str
    mode: ExtractionMode
    models_used: list[str]
    resolved: ResolvedResult
    raw: dict[str, Any] = {}
    ocr_result: list[dict[str, Any]] | None = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


# ── Available Models ──────────────────────────────────────

class ModelInfo(BaseModel):
    name: str
    provider: str
    supports_vision: bool
    available: bool = True
