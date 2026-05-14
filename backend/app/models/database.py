import json
from datetime import datetime
from pathlib import Path

import aiosqlite

from app.config import settings


async def get_db() -> aiosqlite.Connection:
    db_path = Path(settings.DATABASE_URL.replace("sqlite+aiosqlite:///", ""))
    db_path = db_path.resolve()
    db_path.parent.mkdir(parents=True, exist_ok=True)

    conn = await aiosqlite.connect(str(db_path))
    conn.row_factory = aiosqlite.Row
    await conn.execute("PRAGMA journal_mode=WAL")
    await conn.execute("PRAGMA foreign_keys=ON")
    return conn


async def init_db():
    conn = await get_db()
    try:
        await conn.executescript("""
            CREATE TABLE IF NOT EXISTS templates (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT DEFAULT '',
                fields_json TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS extractions (
                id TEXT PRIMARY KEY,
                file_id TEXT NOT NULL,
                mode TEXT NOT NULL,
                models_used TEXT NOT NULL DEFAULT '[]',
                resolved_json TEXT NOT NULL DEFAULT '{}',
                raw_json TEXT NOT NULL DEFAULT '{}',
                created_at TEXT NOT NULL
            );
        """)
        await conn.commit()

        # Insert default templates if table is empty
        cursor = await conn.execute("SELECT COUNT(*) FROM templates")
        count = (await cursor.fetchone())[0]
        if count == 0:
            now = datetime.utcnow().isoformat()
            defaults = [
                {
                    "id": "tpl-id-card",
                    "name": "身份证",
                    "description": "提取身份证上的关键信息",
                    "fields_json": json.dumps([
                        {"key": "name", "label": "姓名", "type": "string", "description": "持证人姓名"},
                        {"key": "gender", "label": "性别", "type": "string", "description": "男或女"},
                        {"key": "ethnicity", "label": "民族", "type": "string", "description": "民族"},
                        {"key": "birth_date", "label": "出生日期", "type": "date", "description": "YYYY年MM月DD日"},
                        {"key": "address", "label": "住址", "type": "string", "description": "身份证上的住址"},
                        {"key": "id_number", "label": "公民身份号码", "type": "string", "description": "18位身份证号"},
                        {"key": "issuing_authority", "label": "签发机关", "type": "string"},
                        {"key": "valid_from", "label": "有效期开始", "type": "date"},
                        {"key": "valid_to", "label": "有效期结束", "type": "date"},
                    ]),
                    "created_at": now, "updated_at": now,
                },
                {
                    "id": "tpl-contract",
                    "name": "通用合同",
                    "description": "提取合同中的关键字段",
                    "fields_json": json.dumps([
                        {"key": "contract_title", "label": "合同标题", "type": "string"},
                        {"key": "party_a", "label": "甲方", "type": "string"},
                        {"key": "party_b", "label": "乙方", "type": "string"},
                        {"key": "sign_date", "label": "签订日期", "type": "date"},
                        {"key": "contract_amount", "label": "合同金额", "type": "number"},
                        {"key": "effective_date", "label": "生效日期", "type": "date"},
                        {"key": "expiry_date", "label": "到期日期", "type": "date"},
                        {"key": "key_terms", "label": "核心条款摘要", "type": "string"},
                    ]),
                    "created_at": now, "updated_at": now,
                },
                {
                    "id": "tpl-invoice",
                    "name": "发票",
                    "description": "提取发票关键信息",
                    "fields_json": json.dumps([
                        {"key": "invoice_number", "label": "发票号码", "type": "string"},
                        {"key": "invoice_code", "label": "发票代码", "type": "string"},
                        {"key": "issue_date", "label": "开票日期", "type": "date"},
                        {"key": "seller_name", "label": "销售方名称", "type": "string"},
                        {"key": "buyer_name", "label": "购买方名称", "type": "string"},
                        {"key": "total_amount", "label": "合计金额", "type": "number"},
                        {"key": "tax_amount", "label": "税额", "type": "number"},
                        {"key": "total_with_tax", "label": "价税合计", "type": "number"},
                    ]),
                    "created_at": now, "updated_at": now,
                },
            ]
            for t in defaults:
                await conn.execute(
                    "INSERT INTO templates VALUES (?, ?, ?, ?, ?, ?)",
                    (t["id"], t["name"], t["description"], t["fields_json"], t["created_at"], t["updated_at"]),
                )
            await conn.commit()
    finally:
        await conn.close()
