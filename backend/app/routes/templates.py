from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.models.schemas import TemplateCreate
from app.services import template_service

router = APIRouter(prefix="/api/templates", tags=["templates"])


@router.get("")
async def list_templates():
    return await template_service.list_templates()


@router.get("/{template_id}")
async def get_template(template_id: str):
    tpl = await template_service.get_template(template_id)
    if not tpl:
        raise HTTPException(404, "模板不存在")
    return tpl


@router.post("")
async def create_template(data: TemplateCreate):
    return await template_service.create_template(data)


@router.delete("/{template_id}")
async def delete_template(template_id: str):
    deleted = await template_service.delete_template(template_id)
    if not deleted:
        raise HTTPException(404, "模板不存在")
    return {"status": "deleted"}
