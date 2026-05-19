from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.config import settings
from app.models.schemas import ExtractionRequest, ExtractionResult
from app.services import file_service, template_service
from app.services.extraction.orchestrator import run_extraction

router = APIRouter(prefix="/api", tags=["extract"])


@router.post("/extract", response_model=ExtractionResult)
async def extract_fields(request: ExtractionRequest):
    # Resolve fields from template or custom
    fields = []
    if request.template_id:
        tpl = await template_service.get_template(request.template_id)
        if not tpl:
            raise HTTPException(404, "模板不存在")
        from app.models.schemas import FieldDef
        fields = [FieldDef(**f) for f in tpl["fields"]]
    elif request.custom_fields:
        fields = request.custom_fields

    if not fields:
        raise HTTPException(400, "请提供 template_id 或 custom_fields")

    # Get file path
    file_path = file_service.get_file_path(request.file_id, processed=request.preprocess.enabled)
    if not file_path:
        raise HTTPException(404, "文件不存在")

    # Collect API keys
    api_keys = {
        "deepseek": settings.DEEPSEEK_API_KEY,
        "mimo": settings.MIMO_API_KEY,
        "qwen": settings.QWEN_API_KEY,
        "anthropic": settings.ANTHROPIC_API_KEY,
        "openai": settings.OPENAI_API_KEY,
    }

    return await run_extraction(
        image_path=str(file_path),
        fields=fields,
        request=request,
        api_keys=api_keys,
    )
