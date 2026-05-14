from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse

from app.models.schemas import FileInfo, PreprocessOptions, PreprocessResult
from app.services import file_service
from app.services.preprocessing.pipeline import run_preprocess_pipeline

router = APIRouter(prefix="/api/files", tags=["files"])


@router.post("/upload", response_model=FileInfo)
async def upload_file(file: UploadFile = File(...)):
    content = await file.read()
    error = file_service.validate_file(file.filename or "", file.content_type or "")
    if error:
        raise HTTPException(400, error)

    info = await file_service.save_upload(
        filename=file.filename or "unknown",
        content_type=file.content_type or "application/octet-stream",
        content=content,
    )
    return FileInfo(**info)


@router.post("/{file_id}/preprocess", response_model=PreprocessResult)
async def preprocess_file(
    file_id: str,
    options: PreprocessOptions = PreprocessOptions(),
):
    file_path = file_service.get_file_path(file_id)
    if not file_path:
        raise HTTPException(404, "文件不存在")

    return await run_preprocess_pipeline(file_id, str(file_path), options)


@router.get("/{file_id}/preview")
async def preview_file(
    file_id: str,
    type: str = Query("original", pattern="^(original|processed)$"),
):
    processed = type == "processed"
    file_path = file_service.get_file_path(file_id, processed=processed)
    if not file_path:
        raise HTTPException(404, "文件不存在或预处理结果已过期")

    media_type = "image/png" if processed else "image/jpeg"
    return FileResponse(str(file_path), media_type=media_type)
