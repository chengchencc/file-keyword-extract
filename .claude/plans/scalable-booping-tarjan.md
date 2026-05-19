# Add DeepSeek, Xiaomi MiMo, Alibaba Qwen Models

## Context

用户要求为 AI 影像关键词提取系统新增三个 AI 模型（DeepSeek、Xiaomi MiMo、Alibaba Qwen），排在现有模型（claude, openai）之前，前后端都要修改。

## Design

### Ordering Strategy

Add `display_order: int` attribute to `BaseModelAdapter` and sort in `get_available_models()`:

| Model | display_order |
|---|---|
| deepseek | 1 |
| mimo | 2 |
| qwen | 3 |
| claude | 10 |
| openai | 11 |

### Key Insight: Frontend is Already Dynamic

前端通过 `GET /api/models` 动态获取模型列表并渲染为复选框，无需修改任何前端代码。只需确保后端返回顺序正确即可。

## Changes

### 1. `backend/app/services/models/base.py` — Add sorting support

- Add `display_order: int = 99` class attribute to `BaseModelAdapter`
- Sort `_model_registry` by `display_order` in `get_available_models()`

### 2. `backend/app/config.py` — Add API key fields

Add three new env vars: `DEEPSEEK_API_KEY`, `MIMO_API_KEY`, `QWEN_API_KEY`

### 3. `backend/app/routes/extract.py` — Wire API keys

Add three new entries to `api_keys` dict matching provider names: `"deepseek"`, `"mimo"`, `"qwen"`

### 4. `backend/app/services/models/deepseek_adapter.py` — New file

Follow `openai_adapter.py` pattern. Uses `AsyncOpenAI` with `base_url="https://api.deepseek.com"`. Class attrs: `display_order = 1`, `provider = "deepseek"`, `model_name = "deepseek-chat"`, `supports_vision = True`

### 5. `backend/app/services/models/mimo_adapter.py` — New file

Follow `openai_adapter.py` pattern. Uses `AsyncOpenAI` with Xiaomi MiMo API endpoint. Class attrs: `display_order = 2`, `provider = "mimo"`, `model_name = "mimo"`, `supports_vision = True`

### 6. `backend/app/services/models/qwen_adapter.py` — New file

Follow `openai_adapter.py` pattern. Uses `AsyncOpenAI` with `base_url="https://dashscope.aliyuncs.com/compatible-mode/v1"`. Class attrs: `display_order = 3`, `provider = "qwen"`, `model_name = "qwen-vl-max"`, `supports_vision = True`

### 7. `backend/app/main.py` — Register new adapters

Add imports for the 3 new adapter modules BEFORE existing imports.

### 8. `backend/.env.example` — Document env vars

Add `DEEPSEEK_API_KEY=`, `MIMO_API_KEY=`, `QWEN_API_KEY=` placeholder entries.

## Files Modified/Created

| File | Action |
|---|---|
| `backend/app/services/models/base.py` | Edit — add `display_order` + sort |
| `backend/app/config.py` | Edit — add 3 env var fields |
| `backend/app/routes/extract.py` | Edit — add 3 api_keys entries |
| `backend/app/main.py` | Edit — add 3 adapter imports |
| `backend/.env.example` | Edit — add 3 placeholder lines |
| `backend/app/services/models/deepseek_adapter.py` | **Create** |
| `backend/app/services/models/mimo_adapter.py` | **Create** |
| `backend/app/services/models/qwen_adapter.py` | **Create** |

No frontend changes needed.

## Verification

1. Start backend: `cd backend && uvicorn app.main:app --reload --port 8000`
2. Verify `GET /api/models` returns models in order: deepseek, mimo, qwen, claude, openai
3. Start frontend: `cd frontend && npm run dev`
4. Verify the model checkboxes appear in the correct order in the UI
