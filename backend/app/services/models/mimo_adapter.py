from __future__ import annotations

import json
from typing import Any

from openai import AsyncOpenAI

from app.models.schemas import FieldDef
from app.services.models.base import (
    BaseModelAdapter,
    build_extraction_prompt,
    build_field_schema,
    image_to_base64,
    register_adapter,
)


@register_adapter("mimo")
class MiMoAdapter(BaseModelAdapter):
    model_name = "mimo"
    provider = "mimo"
    supports_vision = True
    display_order = 2

    def __init__(self, api_key: str = ""):
        self.api_key = api_key
        # TODO: 替换为实际的 Xiaomi MiMo API 端点
        self.client = (
            # AsyncOpenAI(api_key=api_key, base_url="https://api.mimo.xiaomi.com/v1")
            AsyncOpenAI(api_key=api_key, base_url="https://token-plan-cn.xiaomimimo.com/v1")

            if api_key
            else None
        )
        self._model = "mimo-v2.5"

    async def extract_with_vision(self, image_path: str, fields: list[FieldDef]) -> dict[str, Any]:
        b64_data, media_type = image_to_base64(image_path)
        prompt = build_extraction_prompt(fields)
        json_schema = build_field_schema(fields)

        client = self._get_client()
        response = await client.chat.completions.create(
            model=self._model,
            messages=[{
                "role": "system",
                "content": f"你是一个文档影像关键信息提取助手。请严格按照 JSON schema 提取信息。\n\nJSON Schema:\n{json.dumps(json_schema, ensure_ascii=False)}",
            }, {
                "role": "user",
                "content": [
                    {"type": "image_url", "image_url": {"url": f"data:{media_type};base64,{b64_data}"}},
                    {"type": "text", "text": prompt},
                ],
            }],
            max_tokens=4096,
            response_format={"type": "json_object"},
        )

        return self._parse_response(response.choices[0].message.content or "{}")

    async def extract_from_ocr_text(self, ocr_blocks: list[dict], fields: list[FieldDef]) -> dict[str, Any]:
        prompt = build_extraction_prompt(fields)
        json_schema = build_field_schema(fields)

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
        response = await client.chat.completions.create(
            model=self._model,
            messages=[{
                "role": "system",
                "content": f"你是一个文档OCR信息提取助手。以下是OCR识别结果及文字坐标，请结合空间位置关系理解上下文，严格按照 JSON schema 提取信息。\n\nJSON Schema:\n{json.dumps(json_schema, ensure_ascii=False)}",
            }, {
                "role": "user",
                "content": f"OCR 识别结果（含坐标）:\n\n{ocr_full_text}\n\n---\n{prompt}",
            }],
            max_tokens=4096,
            response_format={"type": "json_object"},
        )

        return self._parse_response(response.choices[0].message.content or "{}")

    def _get_client(self) -> AsyncOpenAI:
        if not self.client:
            raise RuntimeError(f"MiMoAdapter not configured: missing API key")
        return self.client

    def _parse_response(self, text: str) -> dict[str, Any]:
        return json.loads(text.strip())
