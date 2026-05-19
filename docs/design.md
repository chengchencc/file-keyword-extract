# 设计文档 — AI 影像关键词提取系统

## 1. 架构设计

### 1.1 系统架构图

```
┌──────────────────────────────────────────────────────────────┐
│                     Frontend (Vue 3 + Vite)                   │
│                                                                │
│  ┌──────────┐  ┌──────────────┐  ┌────────┐  ┌────────────┐  │
│  │ FileUpload│  │PreprocessPrev│  │Template│  │ExtractResult│  │
│  │          │  │              │  │Selector│  │(FieldConsen)│  │
│  └────┬─────┘  └──────┬───────┘  └───┬────┘  └──────┬─────┘  │
│       │               │              │               │         │
│  ┌────┴───────────────┴──────────────┴───────────────┴────┐   │
│  │              Composables (useXxx)                       │   │
│  │         useFileUpload / usePreprocess /                 │   │
│  │         useExtract / useTemplates                       │   │
│  └────────────────────────┬───────────────────────────────┘   │
│                           │ fetch                             │
│  ┌────────────────────────┴───────────────────────────────┐   │
│  │              api/client.ts  (HTTP client)               │   │
│  └────────────────────────────────────────────────────────┘   │
└──────────────────────┬───────────────────────────────────────┘
                       │ HTTP (Vite proxy :5173 → :8000)
┌──────────────────────▼───────────────────────────────────────┐
│                   FastAPI Backend (:8000)                      │
│                                                                │
│  ┌──────────────┐  ┌───────────────┐  ┌───────────────────┐  │
│  │ upload.py    │  │ extract.py    │  │ templates.py      │  │
│  │ models.py    │  │ (routes/)     │  │                   │  │
│  └──────┬───────┘  └───────┬───────┘  └────────┬──────────┘  │
│         │                  │                    │              │
│  ┌──────▼──────────────────▼────────────────────▼──────────┐  │
│  │                   Services Layer                         │  │
│  │                                                          │  │
│  │  ┌──────────────┐  ┌────────────────┐  ┌──────────────┐ │  │
│  │  │ file_service  │  │ preprocess/    │  │ extraction/   │ │  │
│  │  │              │  │  pipeline      │  │  orchestrator │ │  │
│  │  └──────────────┘  │  detector      │  │  resolver     │ │  │
│  │                    │  corrector     │  │  vision_strat │ │  │
│  │                    │  enhancer      │  │  ocr_strat    │ │  │
│  │                    └────────────────┘  └──────┬────────┘ │  │
│  │                                              │          │  │
│  │  ┌──────────────────┐  ┌─────────────────────▼────────┐ │  │
│  │  │ ocr_service      │  │ models/ (Adapter Pattern)     │ │  │
│  │  │  base → DeepSeekAdapter         │ │  │
│  │  │       → MiMoAdapter             │ │  │
│  │  │       → QwenAdapter             │ │  │
│  │  │       → ClaudeAdapter           │ │  │
│  │  │       → OpenAIAdapter           │ │  │
│  │  │       → ... (extensible)        │ │  │
│  │                        └─────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   Data Layer                              │  │
│  │  SQLite (templates, extractions)  │  File System (uploads)│  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

### 1.2 技术选型理由

| 技术 | 选择理由 |
|---|---|
| **FastAPI** | 异步支持（asyncio.gather 并行调模型），自动 OpenAPI 文档，Pydantic 深度集成 |
| **Vue 3 Composition API** | TypeScript 支持好，composables 模式适合提取可复用逻辑 |
| **Vite** | 开发服务器秒启动，内置 proxy 解决跨域 |
| **SQLite + aiosqlite** | 零配置、无需外部数据库进程，适合个人工具 |
| **适配器模式** | 新增模型零侵入，符合开闭原则 |
| **asyncio.gather** | 天然支持并发 LLM 调用，无需引入消息队列 |
| **PaddleOCR** | 百度开源的 OCR 工具库，支持中文识别，模型精度高，需 Python 3.12 以下版本配合 PaddlePaddle 2.x |

---

## 2. 核心模块设计

### 2.1 模型适配器层 (`services/models/`)

**设计模式**: Adapter Pattern + Registry Pattern

```
BaseModelAdapter (ABC)
    ├── model_name: str
    ├── supports_vision: bool
    ├── display_order: int = 99       # 显示排序，越小越靠前
    ├── extract_with_vision(image_path, fields) → dict   # 策略A
    └── extract_from_ocr_text(ocr_blocks, fields) → dict  # 策略B

DeepSeekAdapter(BaseModelAdapter)   # @register_adapter("deepseek"), display_order=1
MiMoAdapter(BaseModelAdapter)       # @register_adapter("mimo"), display_order=2
QwenAdapter(BaseModelAdapter)       # @register_adapter("qwen"), display_order=3
ClaudeAdapter(BaseModelAdapter)     # @register_adapter("claude"), display_order=10
OpenAIAdapter(BaseModelAdapter)     # @register_adapter("openai"), display_order=11
```

**注册机制**:
```python
@register_adapter("claude")
class ClaudeAdapter(BaseModelAdapter): ...

# 使用时
adapter = get_adapter("claude", api_keys)
```

**Vision 提取流程**:
1. `image_to_base64()` 将图片转为 base64 + 媒体类型
2. `build_field_schema()` 将字段定义转为 JSON Schema
3. `build_extraction_prompt()` 生成中文提取指令
4. 调用 Anthropic/OpenAI SDK，图片作为 content block 传入
5. `_parse_response()` 从返回文本解析 JSON

**OCR+LLM 提取流程**:
1. OCR 结果格式化为带坐标的文本: `[坐标:[[x1,y1],...]] 文字内容 (置信度:0.95)`
2. 构建 system prompt 包含 JSON Schema
3. 调用模型的文本 API（不需要 vision 能力）
4. 模型结合坐标空间关系和语义理解提取字段

### 2.2 图像预处理管道 (`services/preprocessing/`)

**管道模式**: 各步骤独立，串联执行，可配置启停。

```
原始图片
  │
  ├─ [可选] detector.detect_document()
  │   Canny 边缘检测 → 高斯模糊 → 轮廓查找 →
  │   最大四边形近似 → 透视变换裁切
  │   输出: 裁切后的文档区域
  │
  ├─ [可选] corrector.correct_skew()
  │   灰度化 → 二值化 → 霍夫线检测 →
  │   统计线段角度 → 中位数作为偏转角度 →
  │   旋转仿射变换（扩展画布避免裁切）
  │   输出: 矫正后的正向图片
  │
  └─ [可选] enhancer.enhance_contrast()
      BGR → LAB → CLAHE on L channel →
      合并 LAB → 非局部均值去噪 →
      锐化卷积核
      输出: 对比度增强的图片
```

**Pipeline 编排**:
```python
async def run_preprocess_pipeline(file_id, source_path, options):
    current_path = source_path
    metrics = {}
    if options.detect_document:
        result = detector.detect_document(current_path, out_path)
        if result["detected"]:
            current_path = out_path
        metrics["detect"] = result
    if options.correct_skew:
        result = corrector.correct_skew(current_path, out_path)
        metrics["correct"] = result
        current_path = out_path
    if options.enhance_contrast:
        result = enhancer.enhance_contrast(current_path, out_path)
        metrics["enhance"] = result
        current_path = out_path
    return PreprocessResult(...)
```

### 2.3 识别编排器 (`services/extraction/orchestrator.py`)

**职责**: 协调预处理 → 策略执行 → 决议的完整流程。

```
run_extraction(image_path, fields, request, api_keys)
  │
  ├─ 1. run_preprocess_pipeline()
  │    根据 request.preprocess 配置执行预处理
  │    得到 working_image 路径
  │
  ├─ 2. 根据 request.mode 选择策略:
  │
  │   mode == "vision":
  │     execute_vision_strategy(image, fields, adapters)
  │       └─ asyncio.gather(
  │            deepseek.extract_with_vision(image, fields),
  │            mimo.extract_with_vision(image, fields),
  │            qwen.extract_with_vision(image, fields),
  │            claude.extract_with_vision(image, fields),
  │            openai.extract_with_vision(image, fields),
  │          )
  │
  │   mode == "ocr":
  │     ocr_blocks = ocr_service.recognize(image)  # 共享 OCR 结果
  │     execute_ocr_strategy(ocr_blocks, fields, adapters)
  │       └─ asyncio.gather(
  │            deepseek.extract_from_ocr_text(ocr_blocks, fields),
  │            mimo.extract_from_ocr_text(ocr_blocks, fields),
  │            qwen.extract_from_ocr_text(ocr_blocks, fields),
  │            claude.extract_from_ocr_text(ocr_blocks, fields),
  │            openai.extract_from_ocr_text(ocr_blocks, fields),
  │          )
  │
  └─ 3. resolve(raw_results, fields)
       对每个字段计算相似度矩阵
       生成 FieldConsensus 列表
       返回 ExtractionResult
```

### 2.4 多模型决议器 (`services/extraction/resolver.py`)

**核心算法**:

```
resolve(model_results, field_definitions):

  for each field in field_definitions:
    values = 从各模型结果中提取该字段的值

    if 只有一个模型:
      confidence = 1.0, 直接采纳

    else:
      # 构建 N×N 相似度矩阵
      for i, j in pairs:
        similarity_matrix[i][j] = compute_similarity(
          values[i], values[j], field.type
        )

      # 每个模型的平均相似度(与其他所有模型)
      avg_sims[i] = mean(similarity_matrix[i][j] for j≠i)

      # 最佳模型 = 平均相似度最高的
      best_idx = argmax(avg_sims)
      confidence = avg_sims[best_idx]
      resolved_value = values[best_idx]

      # 分类
      need_review = confidence < 0.6

相似度算法（按字段类型）:

  string:
    - 归一化（小写、去空格）
    - Levenshtein 距离 → 归一化相似度 (权重 0.6)
    - Jaccard (character bigram)  (权重 0.4)
    - 最终 = 0.6 * lev_sim + 0.4 * jaccard

  number:
    - 清洗（去货币符号、逗号）
    - 相对误差 = |a-b| / max(|a|,|b|)
    - 相似度 = 1 - 相对误差

  date:
    - 多格式解析（YYYY年MM月DD日 / YYYY-MM-DD / YYYYMMDD）
    - 天数差 → 0天=1.0, 1天=0.95, ≤7天=0.8, ≤30天=0.6, >30天=线性衰减
```

### 2.5 OCR 服务 (`services/ocr_service.py`)

**设计要点**:
- 使用 PaddleOCR（需 Python 3.12 以下 + PaddlePaddle 2.x 以避免 PIR 格式兼容性问题）
- 使用 `PaddleOCR(use_angle_cls=True, lang='ch')`，初始化懒加载单例模式
- 同步 OCR 调用通过 `asyncio.to_thread()` 包装避免阻塞事件循环
- PDF 文件自动通过 pypdfium2 转换为 PNG 后识别
- 返回结构化结果: `[{text, bbox[[x1,y1]×4], confidence}, ...]`

```
OcrService.recognize(image_path):
  self._ensure_initialized()           # 懒初始化 PaddleOCR
  file_path = self._ensure_image(path) # PDF 自动转 PNG
  raw = await asyncio.to_thread(       # 线程池执行同步 OCR
    self._ocr.ocr, file_path
  )
  blocks = []
  for line in raw[0]:
    bbox, (text, confidence) = line
    blocks.append({
      "text": text,
      "bbox": [[int(p[0]), int(p[1])] for p in bbox],
      "confidence": round(float(confidence), 4),
    })
  return blocks
```

---

## 3. 数据库设计

### 3.1 表结构 (SQLite)

```sql
CREATE TABLE templates (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    description TEXT DEFAULT '',
    fields_json TEXT NOT NULL DEFAULT '[]',  -- JSON array of FieldDef
    created_at  TEXT NOT NULL,
    updated_at  TEXT NOT NULL
);

CREATE TABLE extractions (
    id         TEXT PRIMARY KEY,
    file_id    TEXT NOT NULL,
    mode       TEXT NOT NULL,                -- 'vision' | 'ocr'
    models_used TEXT NOT NULL DEFAULT '[]',  -- JSON array of model names
    resolved_json TEXT NOT NULL DEFAULT '{}',-- resolved FieldConsensus[]
    raw_json   TEXT NOT NULL DEFAULT '{}',   -- per-model raw results
    created_at TEXT NOT NULL
);
```

### 3.2 默认模板数据

| ID | 名称 | 字段数 |
|---|---|---|
| `tpl-id-card` | 身份证 | 9 (姓名/性别/民族/出生日期/住址/身份证号/签发机关/有效期) |
| `tpl-contract` | 通用合同 | 8 (合同标题/甲乙方/签订日期/金额/生效日期/到期日期/核心条款) |
| `tpl-invoice` | 发票 | 8 (发票号码/代码/开票日期/销售方/购买方/金额/税额/价税合计) |

---

## 4. API 设计

### 4.1 路由总览

| Method | Path | 说明 |
|---|---|---|
| `GET` | `/api/health` | 健康检查 |
| `POST` | `/api/files/upload` | 上传文件 |
| `POST` | `/api/files/{id}/preprocess` | 执行预处理 |
| `GET` | `/api/files/{id}/preview` | 获取文件预览 |
| `POST` | `/api/extract` | 执行字段提取（核心） |
| `GET` | `/api/models` | 列出可用模型 |
| `GET` | `/api/templates` | 列出模板 |
| `POST` | `/api/templates` | 创建模板 |
| `GET` | `/api/templates/{id}` | 获取模板 |
| `DELETE` | `/api/templates/{id}` | 删除模板 |

### 4.2 核心接口: POST /api/extract

**Request**:
```json
{
  "file_id": "uuid",
  "template_id": "tpl-id-card",
  "custom_fields": null,
  "mode": "vision",
  "models": ["deepseek", "mimo", "qwen", "claude", "openai"],
  "preprocess": {
    "enabled": true,
    "detect_document": true,
    "correct_skew": true,
    "enhance_contrast": true
  }
}
```

**Response**:
```json
{
  "id": "ext-xxx",
  "file_id": "uuid",
  "mode": "vision",
  "models_used": ["deepseek", "mimo", "qwen", "claude", "openai"],
  "resolved": {
    "fields": [
      {
        "key": "name",
        "label": "姓名",
        "resolved_value": "张三",
        "confidence": 0.92,
        "need_review": false,
        "per_model": [
          { "model": "claude", "value": "张三", "similarity": 1.0 },
          { "model": "openai", "value": "張三", "similarity": 0.95 }
        ]
      }
    ]
  },
  "raw": {
    "claude": { "name": "张三", ... },
    "openai": { "name": "張三", ... }
  },
  "created_at": "2026-04-29T14:00:00"
}
```

---

## 5. 前端组件设计

### 5.1 组件树

```
App.vue
├── HomeView.vue              # 主工作台（三步流程）
│   ├── FileUpload.vue        # 拖拽/点击上传
│   ├── PreprocessPreview.vue # 预处理前后对比
│   ├── TemplateSelector.vue  # 模板选择/自定义切换
│   ├── SchemaEditor.vue      # 字段定义编辑器
│   └── ExtractResult.vue     # 结果展示
│       └── FieldConsensus.vue # 单字段多模型比对详情
└── TemplatesView.vue         # 模板管理页
    └── SchemaEditor.vue      # 复用字段编辑器
```

### 5.2 数据流 (Composables)

```
useFileUpload()   → { fileInfo, previewUrl, upload(), reset() }
usePreprocess()   → { options, processedPreviewUrl, run(), processing }
useExtract()      → { result, extracting, extract(), reset() }
useTemplates()    → { templates, createTemplate(), deleteTemplate() }
```

组件不直接持有状态，通过 composables 管理。父子组件通过 props/emits 通信，无需 Pinia。

---

## 6. 安全设计

- API Key 通过 `.env` 环境变量注入，`config.py` 使用 `pydantic-settings` 加载
- `.env` 已加入 `.gitignore`，不会提交到版本控制
- 上传文件存储在 `backend/app/storage/`，与代码分离
- CORS 限制为 `http://localhost:5173`
- 文件上传类型白名单校验（扩展名检查）

---

## 7. 扩展指南

### 7.1 添加新模型

在 `backend/app/services/models/` 下创建适配器，实现 `BaseModelAdapter` 并用 `@register_adapter("name")` 注册。通过 `display_order` 控制显示顺序：

```python
# backend/app/services/models/new_adapter.py
@register_adapter("my-model")
class MyModelAdapter(BaseModelAdapter):
    model_name = "my-model"
    provider = "my-provider"
    supports_vision = True
    display_order = 5          # 控制显示顺序，越小越靠前

    async def extract_with_vision(self, image_path, fields):
        ...

    async def extract_from_ocr_text(self, ocr_blocks, fields):
        ...
```

创建后在 `main.py` 中 import 该模块即可自动注册：

### 7.2 添加新预处理步骤

在 `services/preprocessing/` 下新建模块实现处理函数，在 `pipeline.py` 中添加步骤即可。
