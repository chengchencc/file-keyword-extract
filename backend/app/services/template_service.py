from __future__ import annotations

import json
import uuid
from datetime import datetime
from typing import Any

from app.models.database import get_db
from app.models.schemas import Template, TemplateCreate


async def list_templates() -> list[dict]:
    conn = await get_db()
    try:
        cursor = await conn.execute(
            "SELECT id, name, description, fields_json, created_at, updated_at FROM templates ORDER BY created_at DESC"
        )
        rows = await cursor.fetchall()
        return [_row_to_template(r) for r in rows]
    finally:
        await conn.close()


async def get_template(template_id: str) -> dict | None:
    conn = await get_db()
    try:
        cursor = await conn.execute(
            "SELECT id, name, description, fields_json, created_at, updated_at FROM templates WHERE id = ?",
            (template_id,),
        )
        row = await cursor.fetchone()
        return _row_to_template(row) if row else None
    finally:
        await conn.close()


async def create_template(data: TemplateCreate) -> dict:
    conn = await get_db()
    try:
        tpl_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        fields_json = json.dumps([f.model_dump() for f in data.fields], ensure_ascii=False)
        await conn.execute(
            "INSERT INTO templates VALUES (?, ?, ?, ?, ?, ?)",
            (tpl_id, data.name, data.description, fields_json, now, now),
        )
        await conn.commit()
        return await get_template(tpl_id)
    finally:
        await conn.close()


async def delete_template(template_id: str) -> bool:
    conn = await get_db()
    try:
        cursor = await conn.execute("DELETE FROM templates WHERE id = ?", (template_id,))
        await conn.commit()
        return cursor.rowcount > 0
    finally:
        await conn.close()


def _row_to_template(row: Any) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "description": row["description"],
        "fields": json.loads(row["fields_json"]),
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }
