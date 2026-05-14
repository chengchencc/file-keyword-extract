from __future__ import annotations

import json
from typing import Any

from anthropic import AsyncAnthropic

from app.models.schemas import FieldDef
from app.services.models.base import (
    BaseModelAdapter,
    build_extraction_prompt,
    build_field_schema,
    image_to_base64,
    register_adapter,
)


@register_adapter("claude")
class ClaudeAdapter(BaseModelAdapter):
    model_name = "claude-opus-4-7"
    provider = "anthropic"
    supports_vision = True

    def __init__(self, api_key: str = ""):
        self.api_key = api_key
        self.client = AsyncAnthropic(api_key=api_key) if api_key else None
        self._vision_model = "claude-opus-4-7"
        self._text_model = "claude-opus-4-7"

    async def extract_with_vision(self, image_path: str, fields: list[FieldDef]) -> dict[str, Any]:
        b64_data, media_type = image_to_base64(image_path)
        prompt = build_extraction_prompt(fields)
        json_schema = build_field_schema(fields)

        client = self._get_client()
        response = await client.messages.create(
            model=self._vision_model,
            max_tokens=4096,
            system=f"你是一个文档影像关键信息提取助手。请严格按照 JSON schema 提取信息。\n\nJSON Schema:\n{json.dumps(json_schema, ensure_ascii=False)}",
            messages=[{
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {
                            "type": "base64",
                            "media_type": media_type,
                            "data": b64_data,
                        },
                    },
                    {"type": "text", "text": prompt},
                ],
            }],
        )

        return self._parse_response(response.content[0].text)

    async def extract_from_ocr_text(self, ocr_blocks: list[dict], fields: list[FieldDef]) -> dict[str, Any]:
        prompt = build_extraction_prompt(fields)
        json_schema = build_field_schema(fields)

        # Format OCR blocks with spatial context
        ocr_text_parts = []
        for block in ocr_blocks:
            text = block.get("text", "")
            bbox = block.get("bbox", [])
            conf = block.get("confidence", 0)
            if bbox:
                ocr_text_parts.append(f"[坐标:{bbox}] {text} (置信度:{conf:.2f})")
            else:
                ocr_text_parts.append(text)

        ocr_full_text = "\n".join(ocr_text_parts)

        client = self._get_client()
        response = await client.messages.create(
            model=self._text_model,
            max_tokens=4096,
            system=f"你是一个文档OCR信息提取助手。以下是OCR识别结果及文字坐标，请结合空间位置关系理解上下文，严格按照 JSON schema 提取信息。\n\nJSON Schema:\n{json.dumps(json_schema, ensure_ascii=False)}",
            messages=[{
                "role": "user",
                "content": f"OCR 识别结果（含坐标）:\n\n{ocr_full_text}\n\n---\n{prompt}",
            }],
        )

        return self._parse_response(response.content[0].text)

    def _get_client(self) -> AsyncAnthropic:
        if not self.client:
            raise RuntimeError(f"ClaudeAdapter not configured: missing API key")
        return self.client

    def _parse_response(self, text: str) -> dict[str, Any]:
        # Claude typically wraps JSON in code blocks or returns raw JSON
        text = text.strip()
        if text.startswith("```"):
            lines = text.split("\n")
            lines = lines[1:] if len(lines) > 1 else lines
            if lines[-1].startswith("```"):
                lines = lines[:-1]
            text = "\n".join(lines)
        return json.loads(text)
