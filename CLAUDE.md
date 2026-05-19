# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI 影像关键词提取系统 — full-stack app for extracting structured fields from uploaded documents (images/PDFs) using multiple LLM models in parallel with consensus resolution.

- **Frontend**: Vue 3 + TypeScript + Vite (Composition API, `<script setup>`)
- **Backend**: Python FastAPI + SQLite + PaddleOCR + OpenCV
- **AI Models**: DeepSeek, Xiaomi MiMo, Alibaba Qwen, Claude (Anthropic), GPT-4o (OpenAI) — extensible via adapter pattern

## Commands

```bash
# Backend
cd backend
pip install -r requirements.txt
cp .env.example .env   # then edit .env with API keys
uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm install
npm run dev             # dev server at http://localhost:5173, proxies /api to :8000
npm run build           # production build
```

## Architecture

```
Frontend (Vue 3)  ──REST──>  FastAPI Backend
                                 ├── routes/upload.py      File upload + preprocessing
                                 ├── routes/extract.py     Core extraction endpoint
                                 ├── routes/templates.py   Template CRUD
                                 └── routes/models.py      Available model listing

Extraction pipeline:
  1. File uploaded → saved to backend/app/storage/uploads/
  2. Preprocessing (optional): detect document → correct skew → enhance contrast
  3. Strategy selection:
     - "vision": image sent directly to multi-modal LLMs
     - "ocr": PaddleOCR extracts text+coordinates → LLMs do contextual extraction
  4. Multiple models called in parallel (asyncio.gather)
  5. ModelResolver compares field-level similarity, produces consensus + per-model detail
```

## Key Design Decisions

- **Model adapters** (`services/models/`): BaseModelAdapter ABC with `extract_with_vision()` and `extract_from_ocr_text()`. New models register via `@register_adapter("name")` decorator. Display order controlled by `display_order` class attribute.
- **Resolver** (`services/extraction/resolver.py`): Field-level similarity (Levenshtein + Jaccard for strings, relative error for numbers). Three tiers: auto-accept (≥0.9), vote (0.6-0.9), needs review (<0.6).
- **Preprocessing pipeline** (`services/preprocessing/pipeline.py`): Steps are composable and configurable per-request.
- **No auth**: Personal project, no login/authentication.
- **SQLite**: Stores templates and extraction history. Default templates seeded on first startup.
- **Vue composables over Pinia**: Small app, `provide/inject` + composables pattern used instead of state management library.
