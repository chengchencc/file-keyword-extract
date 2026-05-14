   Plan: AI 影像关键词提取系统 (v2)

     Context

     前后端分离的 Web 应用：上传扫描件/照片/PDF → AI 提取关键信息 → 生成结构化字段。

     三个核心需求：
     1. 多模型决议：2-3 个模型并行识别，字段级比对，共识决议，标注来源和相似度
     2. 图像预处理：检测、对比度增强、矫正，提升识别准确率
     3. 双识别模式：直接视觉识别 + PaddleOCR→LLM 两步法

     ---
     技术栈

     ┌──────────┬─────────────────────────────────────────────────┐
     │    层    │                      技术                       │
     ├──────────┼─────────────────────────────────────────────────┤
     │ 前端     │ Vue 3 + TypeScript + Vite                       │
     ├──────────┼─────────────────────────────────────────────────┤
     │ 后端     │ Python FastAPI                                  │
     ├──────────┼─────────────────────────────────────────────────┤
     │ 视觉模型 │ Claude API (Anthropic), GPT-4o (OpenAI), 可扩展 │
     ├──────────┼─────────────────────────────────────────────────┤
     │ OCR      │ PaddleOCR (本地部署)                            │
     ├──────────┼─────────────────────────────────────────────────┤
     │ 图像处理 │ OpenCV, Pillow                                  │
     ├──────────┼─────────────────────────────────────────────────┤
     │ 存储     │ SQLite + 本地文件系统                           │
     └──────────┴─────────────────────────────────────────────────┘

     ---
     架构总览

     ┌─────────────────────────────────────────────────────────┐
     │                      Frontend (Vue 3)                    │
     │  上传 → 预处理预览 → 选模板/识别模式 → 查看决议结果      │
     └──────────────────────┬──────────────────────────────────┘
                            │ REST API
     ┌──────────────────────▼──────────────────────────────────┐
     │                   FastAPI Backend                        │
     │                                                          │
     │  ┌──────────┐  ┌───────────────┐  ┌──────────────────┐  │
     │  │ 文件服务  │  │ 预处理管道     │  │ 识别编排器        │  │
     │  │ upload   │  │ preprocess    │  │ ExtractionOrch.  │  │
     │  └──────────┘  └───────┬───────┘  └────────┬─────────┘  │
     │                        │                    │            │
     │         ┌──────────────┼────────────────────┤            │
     │         ▼              ▼                    ▼            │
     │  ┌─────────────┐ ┌───────────┐  ┌────────────────────┐  │
     │  │ PaddleOCR   │ │ 直接视觉   │  │ 多模型决议器        │  │
     │  │ 服务        │ │ 模式      │  │ ModelResolver      │  │
     │  │ (OCR+LLM)   │ │ (Vision)  │  │ 字段级比对+共识     │  │
     │  └─────────────┘ └───────────┘  └────────────────────┘  │
     │                                                          │
     │  ┌──────────────────────────────────────────────────┐    │
     │  │              模型适配器层 (Adapter Pattern)        │    │
     │  │  ClaudeAdapter  GPT4oAdapter  QwenAdapter  ...    │    │
     │  └──────────────────────────────────────────────────┘    │
     └──────────────────────────────────────────────────────────┘

     ---
     项目结构

     file-keyword-extract/
     ├── backend/
     │   ├── app/
     │   │   ├── main.py
     │   │   ├── config.py
     │   │   ├── routes/
     │   │   │   ├── upload.py           # 文件上传
     │   │   │   ├── extract.py          # 提取任务 (核心入口)
     │   │   │   └── templates.py        # 模板管理
     │   │   ├── services/
     │   │   │   ├── file_service.py         # 文件存储/读取
     │   │   │   ├── preprocessing/
     │   │   │   │   ├── __init__.py
     │   │   │   │   ├── detector.py         # 文档检测 (边缘检测/轮廓)
     │   │   │   │   ├── enhancer.py         # 对比度增强 (CLAHE, 直方图均衡)
     │   │   │   │   ├── corrector.py        # 旋转/透视矫正
     │   │   │   │   └── pipeline.py         # 预处理管道编排
     │   │   │   ├── extraction/
     │   │   │   │   ├── __init__.py
     │   │   │   │   ├── orchestrator.py     # 识别编排器 (选择模式+模型)
     │   │   │   │   ├── vision_strategy.py  # 策略A: 直接视觉识别
     │   │   │   │   ├── ocr_strategy.py     # 策略B: PaddleOCR + LLM
     │   │   │   │   └── resolver.py         # 多模型决议器
     │   │   │   ├── models/
     │   │   │   │   ├── __init__.py
     │   │   │   │   ├── claude_adapter.py   # Claude API 适配器
     │   │   │   │   ├── openai_adapter.py   # GPT-4o 适配器
     │   │   │   │   └── base.py             # 模型适配器基类
     │   │   │   ├── ocr_service.py          # PaddleOCR 封装
     │   │   │   └── template_service.py     # 模板 CRUD
     │   │   ├── models/
     │   │   │   ├── schemas.py              # 全部 Pydantic 模型
     │   │   │   └── database.py             # SQLite
     │   │   └── storage/                    # 上传文件 + 预处理后的文件
     │   ├── requirements.txt
     │   └── .env.example
     ├── frontend/
     │   ├── src/
     │   │   ├── App.vue
     │   │   ├── main.ts
     │   │   ├── router.ts
     │   │   ├── views/
     │   │   │   ├── HomeView.vue            # 主工作台
     │   │   │   └── TemplatesView.vue
     │   │   ├── components/
     │   │   │   ├── FileUpload.vue          # 上传 + 预处理参数配置
     │   │   │   ├── PreprocessPreview.vue   # 预处理前后对比预览
     │   │   │   ├── TemplateSelector.vue
     │   │   │   ├── SchemaEditor.vue
     │   │   │   ├── ExtractResult.vue       # 决议结果展示
     │   │   │   └── FieldConsensus.vue      # 单字段的多模型比对详情
     │   │   ├── composables/
     │   │   │   ├── useFileUpload.ts
     │   │   │   ├── useExtract.ts
     │   │   │   ├── usePreprocess.ts
     │   │   │   └── useTemplates.ts
     │   │   ├── api/
     │   │   │   └── client.ts
     │   │   └── types/
     │   │       └── index.ts
     │   ├── index.html
     │   ├── package.json
     │   ├── vite.config.ts
     │   └── tsconfig.json
     ├── CLAUDE.md
     └── .gitignore

     ---
     核心模块设计

     1. 模型适配器层 (services/models/)

     # base.py — 模型适配器基类
     class BaseModelAdapter(ABC):
         model_name: str
         supports_vision: bool      # 是否直接支持图片识别

         @abstractmethod
         async def extract_with_vision(image_path, fields) -> dict:
             """策略A: 直接传图片给模型，返回 {field_key: field_value}"""
             ...

         @abstractmethod
         async def extract_from_ocr_text(ocr_results, fields) -> dict:
             """策略B: 传入 OCR 文字+坐标，返回 {field_key: field_value}"""
             ...

     具体适配器:
     - ClaudeAdapter: 调用 Anthropic SDK，支持 vision + text
     - OpenAIAdapter: 调用 OpenAI SDK (GPT-4o)
     - 后续可扩展: QwenAdapter, GeminiAdapter

     2. 图像预处理管道 (services/preprocessing/)

     class PreprocessPipeline:
         steps: list[PreprocessStep]  # 可配置步骤序列

         async def run(image_path) -> PreprocessResult:
             # 1. detector: Canny边缘检测 → 找文档区域 → 裁切
             # 2. corrector: 透视变换矫正倾斜
             # 3. enhancer: CLAHE 对比度增强 + 降噪
             # 返回: {original_path, processed_path, detection_bbox, metrics}

     预处理步骤可配置启用/禁用，前端可选择预处理强度。

     3. 识别编排器 (services/extraction/orchestrator.py)

     核心入口，负责整个提取流程：

     class ExtractionOrchestrator:
         def __init__(self, mode, model_adapters, preprocess_pipeline):
             ...

         async def extract(file_id, template_fields, options) -> ExtractionResult:
             # 1. 读取文件
             file = await file_service.get(file_id)

             # 2. 预处理 (可选)
             if options.preprocess_enabled:
                 processed = await preprocess_pipeline.run(file.path)

             # 3. 根据 mode 选择策略并行调用多个模型
             coroutines = []
             for adapter in selected_models:
                 if mode == "vision":
                     coroutines.append(adapter.extract_with_vision(processed.path, fields))
                 elif mode == "ocr":
                     ocr_result = await ocr_service.recognize(processed.path)
                     coroutines.append(adapter.extract_from_ocr_text(ocr_result, fields))

             raw_results = await asyncio.gather(*coroutines)

             # 4. 决议
             resolved = resolver.resolve(raw_results, fields)

             return ExtractionResult(resolved=resolved, raw_per_model=raw_results)

     4. 多模型决议器 (services/extraction/resolver.py)

     class ModelResolver:
         def resolve(model_results, field_definitions) -> ResolvedResult:
             for field in field_definitions:
                 values = [r[field.key] for r in model_results]

                 # 计算字段间相似度矩阵
                 similarity_matrix = compute_similarity(values)

                 # 决议策略:
                 # - 完全一致 (similarity >= 0.9): 直接采用
                 # - 高相似 (0.6-0.9): 取多数 / 取最长 / 取置信度最高
                 # - 低相似 (<0.6): 标记为"需人工确认"

                 field_result = FieldConsensus(
                     field_key=field.key,
                     resolved_value=consensus_value,
                     confidence=avg_similarity,
                     need_review=confidence < threshold,
                     per_model=[
                         ModelFieldResult(model, value, similarity_to_consensus)
                     ]
                 )

     相似度算法:
     - 字符串字段: Levenshtein 距离 + Jaccard 相似度
     - 数值字段: 相对误差
     - 日期字段: 日期解析 + 归一化比较

     5. PaddleOCR 服务 (services/ocr_service.py)

     class OcrService:
         async def recognize(image_path) -> OcrResult:
             """
             调用 PaddleOCR 进行文字识别
             返回: {
                 blocks: [
                     {text, bbox: [[x1,y1],[x2,y2],[x3,y3],[x4,y4]], confidence}
                 ]
             }
             """

     ---
     API 设计

     文件

     - POST /api/files/upload — 上传 + 类型验证
     - POST /api/files/{id}/preprocess — 触发预处理 (可选参数: detection/enhance/correct)
     - GET /api/files/{id}/preview?type=original|processed — 获取文件预览

     提取

     - POST /api/extract — 核心提取接口
     {
       "file_id": "uuid",
       "template_id": "uuid (可选)",
       "custom_fields": [{"key", "label", "type"}] (可选),
       "mode": "vision|ocr",
       "models": ["claude", "openai"],
       "preprocess": true
     }
     - 返回:
     {
       "extraction_id": "uuid",
       "resolved": {
         "fields": [
           {
             "key": "name",
             "label": "姓名",
             "resolved_value": "张三",
             "confidence": 0.92,
             "need_review": false,
             "per_model": [
               {"model": "claude", "value": "张三", "similarity": 1.0},
               {"model": "openai", "value": "張三", "similarity": 0.95}
             ]
           }
         ]
       },
       "raw": { "claude": {...}, "openai": {...} }
     }

     模板

     - GET/POST /api/templates — 模板列表/创建
     - GET/DELETE /api/templates/{id} — 模板详情/删除

     模型管理

     - GET /api/models — 可用模型列表及能力 (是否支持vision等)

     ---
     实现步骤

     Step 1: 后端基础

     - 项目骨架、config、FastAPI app、CORS、SQLite 初始化
     - Pydantic schemas (完整的数据模型定义)
     - requirements.txt

     Step 2: 模型适配器层

     - BaseModelAdapter 抽象基类
     - ClaudeAdapter (Anthropic SDK)
     - OpenAIAdapter (OpenAI SDK)
     - 模型注册/发现机制

     Step 3: 图像预处理管道

     - OpenCV 文档检测 (轮廓检测 + 裁切)
     - 透视矫正
     - CLAHE 对比度增强
     - 可配置管道编排

     Step 4: PaddleOCR 服务

     - PaddleOCR 封装
     - 返回结构化 OCR 结果 (文字 + 坐标 + 置信度)

     Step 5: 识别策略 + 决议器

     - vision_strategy.py: 多个模型并行视觉识别
     - ocr_strategy.py: PaddleOCR → 多个模型并行文本理解
     - resolver.py: 字段级比对 + 共识决议
     - orchestrator.py: 组合上述模块

     Step 6: 路由层

     - 文件上传/预处理/预览路由
     - 提取路由 (核心)
     - 模板管理路由
     - 模型列表路由

     Step 7: 前端

     - Vite + Vue 3 项目初始化
     - 文件上传 + 预处理配置 + 前后对比预览
     - 模板选择/自定义字段
     - 识别模式选择 (视觉/OCR)
     - 多模型选择 (勾选哪些模型参与)
     - 决议结果展示 (字段级展开，显示各模型结果和相似度)
     - 模板管理页面

     ---
     关键技术决策

     1. 模型并行: 使用 asyncio.gather 并发调用多个模型，总耗时≈最慢模型耗时
     2. 决议策略: 字段级相似度计算，三个档位（自动采纳/多数投票/人工确认）
     3. 预处理管道: 各步骤独立，可灵活组合，预处理结果缓存
     4. OCR+LLM 模式: OCR 结果包含坐标信息传给 LLM，利用空间关系辅助理解
     5. 适配器模式: 新增模型只需实现 BaseModelAdapter 接口

     ---
     环境依赖

     # requirements.txt
     fastapi[standard]
     uvicorn
     anthropic
     openai
     paddleocr
     opencv-python-headless
     pillow
     python-multipart
     python-dotenv
     aiofiles
     aiosqlite

     ---
     验证方式

     1. 启动后端: cd backend && uvicorn app.main:app --reload --port 8000
     2. 启动前端: cd frontend && npm run dev
     3. 上传图片 → 开启预处理 → 对比前后效果
     4. 选择 vision 模式 → 勾选 Claude + GPT-4o → 提取 → 查看决议结果
     5. 选择 OCR 模式 → 相同模型 → 对比两种模式效果差异
     6. 查看字段级详情：每个字段展开看各模型输出和相似度