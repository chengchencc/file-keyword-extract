from __future__ import annotations

from fastapi import APIRouter

from app.services.models.base import _model_registry

router = APIRouter(prefix="/api/models", tags=["models"])


@router.get("")
async def list_models():
    return [
        {
            "name": name,
            "provider": cls.provider,
            "supports_vision": cls.supports_vision,
            "available": True,
        }
        for name, cls in _model_registry.items()
    ]
