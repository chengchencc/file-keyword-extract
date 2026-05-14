# AI 影像关键词提取系统

上传扫描件/照片/PDF，多个大模型并行识别，自动提取结构化字段。支持字段级决议比对，标注模型来源和相似度。

## 特性

- **多模型并行识别** — 同时调用 2-3 个大模型，字段级比对、共识决议
- **双识别模式** — 直接视觉识别 + PaddleOCR → LLM 两步法
- **图像预处理** — 文档检测裁切、倾斜矫正、对比度增强（CLAHE）
- **模板系统** — 预置身份证/合同/发票模板，支持自定义字段模板
- **决议透明** — 每个字段可展开查看各模型输出值和相似度

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | Vue 3 + TypeScript + Vite |
| 后端 | Python FastAPI + SQLite |
| AI 模型 | Claude API (Anthropic) + GPT-4o (OpenAI)，可扩展 |
| OCR | PaddleOCR |
| 图像处理 | OpenCV |

## 快速开始

### 1. 环境准备

- Python 3.12+
- Node.js 18+
- 至少一个 LLM API Key（Claude 或 OpenAI）

### 2. 后端

```bash
cd backend

# 安装依赖
pip install -r requirements.txt

# 配置 API Key
cp .env.example .env
# 编辑 .env，填入 ANTHROPIC_API_KEY 和/或 OPENAI_API_KEY

# 启动 (http://localhost:8000)
uvicorn app.main:app --reload --port 8000

# 如果端口被占用:
# netstat -ano | grep ":8000"      # 查占用进程 PID
# taskkill //PID <PID号> //F       # 杀进程（Git Bash 下需双斜杠）
```

### 3. 前端

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器 (http://localhost:5173)
npm run dev
```

### 4. 可选: 安装 OCR 和预处理支持

```bash
# OCR 模式 (若需要 PaddleOCR):
pip install paddleocr

# 图像预处理 (OpenCV):
pip install opencv-python-headless
```

## 项目结构

```
file-keyword-extract/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI 入口
│   │   ├── config.py            # 环境配置
│   │   ├── routes/              # API 路由
│   │   │   ├── upload.py        # 文件上传/预处理/预览
│   │   │   ├── extract.py       # 核心提取接口
│   │   │   ├── templates.py     # 模板 CRUD
│   │   │   └── models.py        # 可用模型列表
│   │   ├── services/
│   │   │   ├── file_service.py          # 文件存储
│   │   │   ├── ocr_service.py          # PaddleOCR 封装
│   │   │   ├── template_service.py     # 模板 CRUD
│   │   │   ├── preprocessing/          # 图像预处理
│   │   │   │   ├── detector.py         # 文档检测
│   │   │   │   ├── corrector.py        # 倾斜矫正
│   │   │   │   ├── enhancer.py         # 对比度增强
│   │   │   │   └── pipeline.py         # 管道编排
│   │   │   ├── extraction/             # 核心识别逻辑
│   │   │   │   ├── orchestrator.py     # 识别编排器
│   │   │   │   ├── vision_strategy.py  # 直接视觉识别
│   │   │   │   ├── ocr_strategy.py     # OCR + LLM
│   │   │   │   └── resolver.py         # 多模型决议器
│   │   │   └── models/                 # 模型适配器
│   │   │       ├── base.py             # 适配器基类
│   │   │       ├── claude_adapter.py   # Claude 适配器
│   │   │       └── openai_adapter.py   # GPT-4o 适配器
│   │   └── models/
│   │       ├── schemas.py              # Pydantic 模型
│   │       └── database.py             # SQLite 初始化
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/           # Vue 组件
│   │   ├── composables/          # 可复用逻辑
│   │   ├── views/                # 页面
│   │   ├── api/client.ts         # API 客户端
│   │   └── types/index.ts        # 类型定义
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   ├── requirements.md           # 需求文档
│   └── design.md                 # 设计文档
└── CLAUDE.md
```

## API 概览

| Method | Path | 说明 |
|---|---|---|
| `GET` | `/api/health` | 健康检查 |
| `POST` | `/api/files/upload` | 上传文件 |
| `POST` | `/api/files/{id}/preprocess` | 图像预处理 |
| `GET` | `/api/files/{id}/preview` | 文件预览 |
| `POST` | `/api/extract` | **核心**: 字段提取 |
| `GET` | `/api/models` | 可用模型列表 |
| `GET/POST` | `/api/templates` | 模板列表/创建 |
| `GET/DELETE` | `/api/templates/{id}` | 模板详情/删除 |

## 使用流程

1. **上传** — 拖拽或点击上传影像文件（支持 JPG/PNG/PDF）
2. **预处理**（可选） — 开启文档检测、倾斜矫正、对比度增强
3. **选择模板** — 使用预置模板或自定义提取字段
4. **配置识别** — 选择直接视觉识别或 OCR+LLM 模式，勾选参与模型
5. **提取** — 点击开始，等待多模型并行返回结果
6. **查看决议** — 展开每个字段查看各模型输出和相似度

## 配置

复制 `backend/.env.example` 为 `backend/.env`:

```env
ANTHROPIC_API_KEY=sk-ant-...    # Claude API Key
OPENAI_API_KEY=sk-...           # OpenAI API Key (GPT-4o)
STORAGE_DIR=./app/storage       # 上传文件存储目录
DATABASE_URL=sqlite+aiosqlite:///./app/storage/app.db
```

## 扩展新模型

在 `backend/app/services/models/` 下创建适配器，实现 `BaseModelAdapter` 并用 `@register_adapter("name")` 注册：

```python
from app.services.models.base import BaseModelAdapter, register_adapter

@register_adapter("my-model")
class MyModelAdapter(BaseModelAdapter):
    model_name = "my-model"
    provider = "my-provider"
    supports_vision = True

    async def extract_with_vision(self, image_path, fields):
        ...

    async def extract_from_ocr_text(self, ocr_blocks, fields):
        ...
```

## 文档

- [需求文档](docs/requirements.md)
- [设计文档](docs/design.md)
