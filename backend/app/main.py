from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models.database import init_db

# Import adapters so they self-register via @register_adapter
import app.services.models.deepseek_adapter  # noqa: F401
import app.services.models.mimo_adapter  # noqa: F401
import app.services.models.qwen_adapter  # noqa: F401
import app.services.models.claude_adapter  # noqa: F401
import app.services.models.openai_adapter  # noqa: F401

from app.routes import extract, models, templates, upload
# 导入 uvicorn 用于运行 FastAPI 应用
import uvicorn

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="AI 影像关键词提取系统",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(extract.router)
app.include_router(templates.router)
app.include_router(models.router)


@app.get("/api/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    # 启动应用，监听 8000 端口，0.0.0.0 表示监听所有网络接口
    uvicorn.run(app, host="0.0.0.0", port=8001)