const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");

// ─── React Icon Helpers ───────────────────────────────────────────
function renderIconSvg(IconComponent, color = "#2563EB", size = 256) {
  return ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComponent, { color, size: String(size) })
  );
}

async function iconToBase64Png(IconComponent, color, size = 256) {
  const svg = renderIconSvg(IconComponent, color, size);
  const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + pngBuffer.toString("base64");
}

// ─── Color Palette ────────────────────────────────────────────────
const C = {
  navy:      "0F2B46",
  blue:      "2563EB",
  blueLight: "DBEAFE",
  teal:      "0D9488",
  amber:     "D97706",
  bgLight:   "F8FAFC",
  white:     "FFFFFF",
  textDark:  "1E293B",
  textMed:   "475569",
  textLight: "94A3B8",
  green:     "10B981",
  red:       "EF4444",
  divider:   "E2E8F0",
};

// ─── Fonts ────────────────────────────────────────────────────────
const FONT_TITLE = "Arial";
const FONT_BODY  = "Arial";

// ─── Helpers ──────────────────────────────────────────────────────
function addSectionHeader(slide, title, slideIdx) {
  // Top accent bar
  slide.addShape("rect", {
    x: 0, y: 0, w: 10, h: 0.06,
    fill: { color: C.teal },
  });
  // Title
  slide.addText(title, {
    x: 0.6, y: 0.2, w: 8.8, h: 0.6,
    fontSize: 28, fontFace: FONT_TITLE, color: C.navy, bold: true,
    margin: 0,
  });
  // Bottom divider
  slide.addShape("rect", {
    x: 0.6, y: 0.85, w: 8.8, h: 0.02,
    fill: { color: C.divider },
  });
}

function addFooter(slide, text, pageNum) {
  slide.addText(text, {
    x: 0.6, y: 5.15, w: 7, h: 0.3,
    fontSize: 9, fontFace: FONT_BODY, color: C.textLight, margin: 0,
  });
  slide.addText(String(pageNum), {
    x: 8.8, y: 5.15, w: 0.6, h: 0.3,
    fontSize: 9, fontFace: FONT_BODY, color: C.textLight, align: "right", margin: 0,
  });
}

function addBulletBlock(slide, items, opts = {}) {
  const textArr = items.map((item, i) => ({
    text: item,
    options: {
      bullet: true,
      breakLine: i < items.length - 1,
      fontSize: opts.fontSize || 14,
      color: opts.color || C.textDark,
      fontFace: FONT_BODY,
    },
  }));
  slide.addText(textArr, {
    x: opts.x || 0.6, y: opts.y || 1.1, w: opts.w || 8.8, h: opts.h || 2.5,
    valign: "top", paraSpaceAfter: 6,
  });
}

// Colored pill badge
function addBadge(slide, text, x, y, w, h, color) {
  slide.addShape("rect", {
    x, y, w, h,
    fill: { color: color || C.blue },
    rectRadius: h / 2,
  });
  slide.addText(text, {
    x, y, w, h,
    fontSize: 10, fontFace: FONT_BODY, color: C.white, align: "center", valign: "middle",
    margin: 0,
  });
}

// ─── Main ─────────────────────────────────────────────────────────
async function main() {
  // Pre-render icons
  const { FaFileAlt, FaUsers, FaLayerGroup, FaCogs, FaCheckCircle, FaArrowRight, FaLightbulb, FaRocket, FaQuestionCircle, FaChartBar, FaUserTie, FaLaptopCode, FaBrain, FaServer, FaPalette, FaMobileAlt } = require("react-icons/fa");

  const icons = {};
  const iconList = [
    ["file",     FaFileAlt,     C.blue],
    ["users",    FaUsers,       C.teal],
    ["layers",   FaLayerGroup,  C.amber],
    ["cogs",     FaCogs,        C.textMed],
    ["check",    FaCheckCircle, C.green],
    ["arrow",    FaArrowRight,  C.blue],
    ["bulb",     FaLightbulb,   C.amber],
    ["rocket",   FaRocket,      C.teal],
    ["question", FaQuestionCircle, C.white],
    ["chart",    FaChartBar,    C.blue],
    ["user",     FaUserTie,     C.navy],
    ["laptop",   FaLaptopCode,  C.teal],
    ["brain",    FaBrain,       C.blue],
    ["server",   FaServer,      C.textMed],
    ["palette",  FaPalette,     C.amber],
    ["mobile",   FaMobileAlt,   C.teal],
  ];
  for (const [name, component, color] of iconList) {
    icons[name] = await iconToBase64Png(component, "#" + color);
  }

  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.author = "AI Document Extraction Platform";
  pres.title = "基于多模态大语言模型与多模型决议的智能文档信息提取平台";

  // ════════════════════════════════════════════════════════════════
  // SLIDE 1: Title
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.navy };

    // Decorative top-right circle
    s.addShape("oval", {
      x: 7.5, y: -1.5, w: 4, h: 4,
      fill: { color: C.teal, transparency: 85 },
    });
    s.addShape("oval", {
      x: 8.0, y: -1.0, w: 2.5, h: 2.5,
      fill: { color: C.blue, transparency: 80 },
    });

    // Icon
    s.addImage({ data: icons.brain, x: 0.8, y: 0.8, w: 0.6, h: 0.6 });

    // Main title
    s.addText("基于多模态大语言模型\n与多模型决议的\n智能文档信息提取平台", {
      x: 0.8, y: 1.5, w: 8.5, h: 2.2,
      fontSize: 32, fontFace: FONT_TITLE, color: C.white, bold: true,
      lineSpacingMultiple: 1.3, margin: 0,
    });

    // Subtitle
    s.addText("产品设计论文答辩", {
      x: 0.8, y: 3.8, w: 5, h: 0.5,
      fontSize: 20, fontFace: FONT_BODY, color: C.teal, margin: 0,
    });

    // Bottom info bar
    s.addShape("rect", {
      x: 0, y: 4.9, w: 10, h: 0.725,
      fill: { color: "081B2E" },
    });
    s.addText("答辩人：XXXXX　　指导教师：XXXXX　　2026年5月", {
      x: 0.8, y: 4.9, w: 8.5, h: 0.725,
      fontSize: 13, fontFace: FONT_BODY, color: C.textLight, valign: "middle", margin: 0,
    });
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 2: Outline
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "目  录", 2);

    const items = [
      { num: "01", title: "需求分析",     sub: "用户分析 · 竞品分析 · 需求整理 · 技术分析", icon: icons.users },
      { num: "02", title: "产品核心创新", sub: "多模型决议 · 双模式识别 · 模板系统",        icon: icons.brain },
      { num: "03", title: "系统架构设计", sub: "技术选型 · 适配器模式 · 处理流水线",         icon: icons.cogs },
      { num: "04", title: "交互与视觉设计", sub: "信息架构 · 交互流程 · 视觉系统",           icon: icons.palette },
      { num: "05", title: "原型验证与总结", sub: "功能实现 · 技术验证 · 未来展望",           icon: icons.rocket },
    ];

    items.forEach((item, i) => {
      const yBase = 1.2 + i * 0.85;
      // Card bg
      s.addShape("rect", {
        x: 0.6, y: yBase, w: 8.8, h: 0.7,
        fill: { color: C.white },
        shadow: { type: "outer", color: "000000", blur: 4, offset: 1, angle: 135, opacity: 0.08 },
      });
      // Left accent
      s.addShape("rect", {
        x: 0.6, y: yBase, w: 0.06, h: 0.7,
        fill: { color: C.teal },
      });
      // Number
      s.addText(item.num, {
        x: 0.85, y: yBase, w: 0.5, h: 0.7,
        fontSize: 20, fontFace: FONT_TITLE, color: C.teal, bold: true, valign: "middle", margin: 0,
      });
      // Icon
      s.addImage({ data: item.icon, x: 1.45, y: yBase + 0.15, w: 0.4, h: 0.4 });
      // Title
      s.addText(item.title, {
        x: 2.0, y: yBase + 0.05, w: 6, h: 0.35,
        fontSize: 16, fontFace: FONT_TITLE, color: C.textDark, bold: true, valign: "middle", margin: 0,
      });
      // Subtitle
      s.addText(item.sub, {
        x: 2.0, y: yBase + 0.38, w: 6, h: 0.28,
        fontSize: 11, fontFace: FONT_BODY, color: C.textLight, valign: "middle", margin: 0,
      });
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 2);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 3: Background & Problem
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "一、需求分析 · 背景与痛点", 3);

    // Pain point cards - 2x2 grid
    const pains = [
      { title: "人工录入效率低", desc: "日均处理30-50份凭证，每份3-5分钟，日耗时2-3小时", icon: icons.user },
      { title: "商业服务成本高", desc: "云OCR按量计费，大批量成本不可控；字段模板固定，定制需额外开发", icon: icons.server },
      { title: "单模型输出不可信", desc: "大模型存在「幻觉」风险，单一模型输出缺乏交叉验证机制", icon: icons.brain },
      { title: "隐私合规顾虑", desc: "敏感财务/身份信息不宜上传第三方云服务，需要本地化部署方案", icon: icons.laptop },
    ];

    const cols = [0, 1];
    const cardW = 4.15;
    const cardH = 1.6;
    const gapX = 0.5;
    const gapY = 0.3;

    pains.forEach((p, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 0.6 + col * (cardW + gapX);
      const y = 1.1 + row * (cardH + gapY);

      // Card
      s.addShape("rect", {
        x, y, w: cardW, h: cardH,
        fill: { color: C.white },
        shadow: { type: "outer", color: "000000", blur: 3, offset: 1, angle: 135, opacity: 0.06 },
      });
      // Top accent
      s.addShape("rect", {
        x, y, w: cardW, h: 0.04,
        fill: { color: C.blue },
      });
      // Icon
      s.addImage({ data: p.icon, x: x + 0.2, y: y + 0.2, w: 0.35, h: 0.35 });
      // Title
      s.addText(p.title, {
        x: x + 0.65, y: y + 0.15, w: cardW - 0.85, h: 0.4,
        fontSize: 15, fontFace: FONT_TITLE, color: C.textDark, bold: true, valign: "middle", margin: 0,
      });
      // Description
      s.addText(p.desc, {
        x: x + 0.2, y: y + 0.65, w: cardW - 0.4, h: cardH - 0.85,
        fontSize: 12, fontFace: FONT_BODY, color: C.textMed, valign: "top", margin: 0,
      });
    });

    // Bottom insight bar
    s.addShape("rect", {
      x: 0.6, y: 4.45, w: 8.8, h: 0.5,
      fill: { color: C.blueLight },
    });
    s.addText("核心诉求：高准确率 · 高灵活性 · 低门槛", {
      x: 0.6, y: 4.45, w: 8.8, h: 0.5,
      fontSize: 15, fontFace: FONT_BODY, color: C.blue, bold: true, align: "center", valign: "middle", margin: 0,
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 3);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 4: Competitive Analysis
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "一、需求分析 · 竞品分析", 4);

    // Table header
    const headerOpts = { fill: { color: C.navy }, color: C.white, bold: true, fontSize: 12, fontFace: FONT_BODY, align: "center", valign: "middle" };
    const cellOpts = { fontSize: 11, fontFace: FONT_BODY, color: C.textDark, valign: "middle", align: "center" };

    const tableData = [
      [
        { text: "类别", options: { ...headerOpts } },
        { text: "代表产品", options: { ...headerOpts } },
        { text: "核心优势", options: { ...headerOpts } },
        { text: "主要不足", options: { ...headerOpts } },
      ],
      [
        { text: "云服务API", options: { ...cellOpts, fill: { color: C.white } } },
        { text: "百度OCR\n腾讯云OCR", options: { ...cellOpts, fill: { color: C.white } } },
        { text: "引擎成熟\nSLA保障", options: { ...cellOpts, fill: { color: C.white } } },
        { text: "成本高、字段固定\n数据需上传", options: { ...cellOpts, fill: { color: C.white } } },
      ],
      [
        { text: "传统OCR软件", options: { ...cellOpts, fill: { color: "F8FAFC" } } },
        { text: "ABBYY\n天若OCR", options: { ...cellOpts, fill: { color: "F8FAFC" } } },
        { text: "离线可用\n一次性付费", options: { ...cellOpts, fill: { color: "F8FAFC" } } },
        { text: "仅输出文本流\n无结构化提取", options: { ...cellOpts, fill: { color: "F8FAFC" } } },
      ],
      [
        { text: "AI大模型直调", options: { ...cellOpts, fill: { color: C.white } } },
        { text: "ChatGPT\nClaude", options: { ...cellOpts, fill: { color: C.white } } },
        { text: "灵活性极高\n任意版式", options: { ...cellOpts, fill: { color: C.white } } },
        { text: "无批量能力\n无交叉验证", options: { ...cellOpts, fill: { color: C.white } } },
      ],
    ];

    s.addTable(tableData, {
      x: 0.6, y: 1.1, w: 8.8,
      colW: [1.5, 1.8, 2.5, 3.0],
      rowH: [0.4, 0.55, 0.55, 0.55],
      border: { pt: 0.5, color: C.divider },
    });

    // Differentiation highlight
    s.addShape("rect", {
      x: 0.6, y: 3.55, w: 8.8, h: 1.2,
      fill: { color: C.white },
      shadow: { type: "outer", color: "000000", blur: 3, offset: 1, angle: 135, opacity: 0.06 },
    });
    s.addShape("rect", {
      x: 0.6, y: 3.55, w: 0.06, h: 1.2,
      fill: { color: C.teal },
    });

    s.addText("本产品差异化定位", {
      x: 0.85, y: 3.6, w: 3, h: 0.35,
      fontSize: 14, fontFace: FONT_TITLE, color: C.teal, bold: true, margin: 0,
    });

    const diffItems = [
      "本地部署 —— 代码开源、数据本地存储，满足隐私敏感场景",
      "多模型决议 —— 2-3个异构大模型并行调用 + 字段级相似度仲裁（行业独创）",
      "模板系统 —— 预置身份证/合同/发票模板，支持自定义字段",
      "双模式识别 —— 视觉直传 或 OCR+LLM，按文档类型灵活切换",
    ];
    addBulletBlock(s, diffItems, { x: 0.85, y: 3.95, w: 8.4, h: 0.75, fontSize: 11, color: C.textDark });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 4);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 5: Core Innovation - Multi-Model Resolution
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.navy };

    // Decorative element
    s.addShape("oval", {
      x: -1.5, y: -1.5, w: 4, h: 4,
      fill: { color: C.teal, transparency: 90 },
    });
    s.addShape("oval", {
      x: 8, y: 3.5, w: 3.5, h: 3.5,
      fill: { color: C.blue, transparency: 88 },
    });

    s.addText("核心创新：多模型并行调用与决议机制", {
      x: 0.6, y: 0.3, w: 8.8, h: 0.6,
      fontSize: 26, fontFace: FONT_TITLE, color: C.white, bold: true, margin: 0,
    });

    // Process flow: 3 stages
    const stages = [
      {
        title: "并行调用",
        desc: "asyncio.gather\n同时调用Claude\n与GPT-4o",
        icon: icons.cogs,
        color: C.blue,
      },
      {
        title: "相似度矩阵",
        desc: "每个字段构建\nN×N相似度矩阵\nLevenshtein+Jaccard",
        icon: icons.chart,
        color: C.teal,
      },
      {
        title: "三档分类",
        desc: "自动采纳 ≥0.9\n多数投票 0.6-0.9\n人工确认 <0.6",
        icon: icons.check,
        color: C.green,
      },
    ];

    stages.forEach((st, i) => {
      const x = 0.6 + i * 3.1;
      const cardW = 2.8;

      // Card
      s.addShape("rect", {
        x, y: 1.2, w: cardW, h: 2.6,
        fill: { color: C.white, transparency: 8 },
        line: { color: st.color, width: 1.5 },
      });

      // Stage number
      s.addShape("rect", {
        x, y: 1.2, w: cardW, h: 0.04,
        fill: { color: st.color },
      });

      // Icon
      s.addImage({ data: st.icon, x: x + cardW / 2 - 0.2, y: 1.4, w: 0.4, h: 0.4 });

      // Title
      s.addText(st.title, {
        x, y: 1.85, w: cardW, h: 0.4,
        fontSize: 16, fontFace: FONT_TITLE, color: C.white, bold: true, align: "center", valign: "middle", margin: 0,
      });

      // Description
      s.addText(st.desc, {
        x: x + 0.15, y: 2.35, w: cardW - 0.3, h: 1.2,
        fontSize: 12, fontFace: FONT_BODY, color: "B0C4DE", align: "center", valign: "top", margin: 0,
      });

      // Arrow between cards
      if (i < stages.length - 1) {
        s.addImage({ data: icons.arrow, x: x + cardW + 0.05, y: 2.2, w: 0.3, h: 0.3 });
      }
    });

    // Bottom: key insight
    s.addShape("rect", {
      x: 0.6, y: 4.1, w: 8.8, h: 0.9,
      fill: { color: "081B2E" },
    });
    s.addText([
      { text: "设计思想：", options: { bold: true, color: C.teal } },
      { text: "将每个大模型视为独立「专家Agent」，决议器扮演「仲裁Agent」角色，将单模型置信度的「黑盒估计」问题转化为「白盒比较」问题", options: { color: "B0C4DE" } },
    ], {
      x: 0.8, y: 4.1, w: 8.4, h: 0.9,
      fontSize: 12, fontFace: FONT_BODY, valign: "middle", margin: 0,
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 5);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 6: Technical Architecture
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "三、系统架构 · 技术选型", 6);

    // Architecture layers - horizontal pipeline
    const layers = [
      { label: "前端层", tech: "Vue 3 + TS\nVite", desc: "Composition API\n三步线性交互流", color: C.blue },
      { label: "API层", tech: "FastAPI\nREST", desc: "异步并行调用\nasyncio.gather", color: C.teal },
      { label: "OCR引擎", tech: "PaddleOCR", desc: "中文OCR领先\n离线可用", color: C.amber },
      { label: "AI模型层", tech: "Claude\nGPT-4o", desc: "适配器模式\n可扩展架构", color: C.navy },
      { label: "数据层", tech: "SQLite\naiosqlite", desc: "零配置\n模板+历史存储", color: C.textMed },
    ];

    layers.forEach((l, i) => {
      const x = 0.3 + i * 1.95;
      const cardW = 1.75;
      const cardH = 2.4;

      s.addShape("rect", {
        x, y: 1.1, w: cardW, h: cardH,
        fill: { color: C.white },
        shadow: { type: "outer", color: "000000", blur: 3, offset: 1, angle: 135, opacity: 0.06 },
      });
      // Color top bar
      s.addShape("rect", {
        x, y: 1.1, w: cardW, h: 0.04,
        fill: { color: l.color },
      });
      // Layer label
      s.addText(l.label, {
        x, y: 1.2, w: cardW, h: 0.4,
        fontSize: 13, fontFace: FONT_TITLE, color: l.color, bold: true, align: "center", valign: "middle", margin: 0,
      });
      // Tech
      s.addText(l.tech, {
        x: x + 0.1, y: 1.65, w: cardW - 0.2, h: 0.65,
        fontSize: 14, fontFace: FONT_TITLE, color: C.textDark, bold: true, align: "center", valign: "middle", margin: 0,
      });
      // Desc
      s.addText(l.desc, {
        x: x + 0.1, y: 2.35, w: cardW - 0.2, h: 0.9,
        fontSize: 11, fontFace: FONT_BODY, color: C.textMed, align: "center", valign: "top", margin: 0,
      });

      // Arrow between layers
      if (i < layers.length - 1) {
        s.addImage({ data: icons.arrow, x: x + cardW - 0.05, y: 2.0, w: 0.25, h: 0.25 });
      }
    });

    // Pipeline description
    s.addShape("rect", {
      x: 0.6, y: 3.75, w: 8.8, h: 1.0,
      fill: { color: C.white },
      shadow: { type: "outer", color: "000000", blur: 2, offset: 1, angle: 135, opacity: 0.05 },
    });

    const pipelineSteps = [
      "文件上传 → 图像预处理（可选：裁切、矫正、增强） → 识别模式选择（视觉/OCR+LLM）",
      "→ 多模型并行提取（Claude + GPT-4o） → Resolver字段级决议 → 结构化结果展示与导出",
    ];
    s.addText(pipelineSteps.join("\n"), {
      x: 0.8, y: 3.8, w: 8.4, h: 0.9,
      fontSize: 12, fontFace: FONT_BODY, color: C.textDark, valign: "middle", margin: 0,
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 6);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 7: Feature Overview
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "一、需求分析 · 功能需求概览", 7);

    // P0 features
    s.addBadge = (text, x, y) => {
      s.addShape("rect", { x, y, w: 0.35, h: 0.22, fill: { color: C.red }, rectRadius: 0.04 });
      s.addText(text, { x, y, w: 0.35, h: 0.22, fontSize: 8, fontFace: FONT_BODY, color: C.white, align: "center", valign: "middle", margin: 0 });
    };

    const features = [
      { priority: "P0", priorityColor: C.red, items: [
        "文件上传：拖拽/点击上传，支持JPG/PNG/PDF，≤20MB",
        "字段模板管理：预置身份证/合同/发票 + 自定义字段",
        "双模式识别：视觉直传多模态大模型 / OCR+LLM前端OCR增强",
        "多模型决议：1-3个模型并行，字段级交叉验证与置信度分类",
        "结构化展示与导出：决议列表 + 原始JSON导出",
      ]},
      { priority: "P1", priorityColor: C.amber, items: [
        "图像预处理：文档检测裁切、倾斜矫正、对比度增强",
        "需确认字段黄色视觉标识：置信度<0.6自动高亮",
      ]},
      { priority: "P2", priorityColor: C.textLight, items: [
        "批量文件处理：队列化多文件识别",
        "历史记录管理：提取历史查询与回溯",
      ]},
    ];

    let yPos = 1.15;
    features.forEach((fg) => {
      // Priority header row
      s.addShape("rect", {
        x: 0.6, y: yPos, w: 8.8, h: 0.35,
        fill: { color: fg.priorityColor },
      });
      s.addText(fg.priority + " 核心功能", {
        x: 0.8, y: yPos, w: 2, h: 0.35,
        fontSize: 13, fontFace: FONT_TITLE, color: C.white, bold: true, valign: "middle", margin: 0,
      });

      // Feature items
      fg.items.forEach((item, idx) => {
        const rowY = yPos + 0.35 + idx * 0.32;
        s.addShape("rect", {
          x: 0.6, y: rowY, w: 8.8, h: 0.32,
          fill: { color: idx % 2 === 0 ? C.white : "F1F5F9" },
        });
        s.addText("▸ " + item, {
          x: 0.8, y: rowY, w: 8.4, h: 0.32,
          fontSize: 11, fontFace: FONT_BODY, color: C.textDark, valign: "middle", margin: 0,
        });
      });

      yPos += 0.35 + fg.items.length * 0.32 + 0.15;
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 7);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 8: Interaction Design - Three Steps
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "四、交互设计 · 三步线性流程", 8);

    const steps = [
      {
        num: "01", title: "上传文件",
        points: ["拖拽/点击上传", "格式与大小校验", "缩略图回显"],
        color: C.blue,
        icon: icons.file,
      },
      {
        num: "02", title: "配置提取",
        points: ["模板选择/自定义", "模式+模型勾选", "可选预处理增强"],
        color: C.teal,
        icon: icons.cogs,
      },
      {
        num: "03", title: "结果展示",
        points: ["字段决议列表", "置信度三档展示", "JSON导出/重新配置"],
        color: C.green,
        icon: icons.check,
      },
    ];

    steps.forEach((st, i) => {
      const x = 0.4 + i * 3.2;
      const cardW = 2.9;

      // Card
      s.addShape("rect", {
        x, y: 1.1, w: cardW, h: 2.6,
        fill: { color: C.white },
        shadow: { type: "outer", color: "000000", blur: 4, offset: 2, angle: 135, opacity: 0.08 },
      });

      // Number circle
      s.addShape("oval", {
        x: x + 0.3, y: 1.3, w: 0.55, h: 0.55,
        fill: { color: st.color },
      });
      s.addText(st.num, {
        x: x + 0.3, y: 1.3, w: 0.55, h: 0.55,
        fontSize: 18, fontFace: FONT_TITLE, color: C.white, bold: true, align: "center", valign: "middle", margin: 0,
      });

      // Title
      s.addText(st.title, {
        x: x + 1.0, y: 1.3, w: cardW - 1.2, h: 0.55,
        fontSize: 18, fontFace: FONT_TITLE, color: C.textDark, bold: true, valign: "middle", margin: 0,
      });

      // Divider
      s.addShape("rect", {
        x: x + 0.3, y: 2.0, w: cardW - 0.6, h: 0.015,
        fill: { color: C.divider },
      });

      // Points
      const pointText = st.points.map((p, idx) => ({
        text: p,
        options: {
          bullet: true,
          breakLine: idx < st.points.length - 1,
          fontSize: 12,
          color: C.textMed,
          fontFace: FONT_BODY,
        },
      }));
      s.addText(pointText, {
        x: x + 0.3, y: 2.15, w: cardW - 0.6, h: 1.3,
        paraSpaceAfter: 4, valign: "top",
      });

      // Arrow
      if (i < steps.length - 1) {
        s.addImage({ data: icons.arrow, x: x + cardW + 0.05, y: 2.1, w: 0.35, h: 0.35 });
      }
    });

    // Bottom: key interaction highlight
    s.addShape("rect", {
      x: 0.6, y: 4.0, w: 8.8, h: 0.95,
      fill: { color: C.white },
      shadow: { type: "outer", color: "000000", blur: 2, offset: 1, angle: 135, opacity: 0.05 },
    });
    s.addText([
      { text: "交互亮点：", options: { bold: true, color: C.teal } },
      { text: "拖拽上传实时回显 · 预处理前后对比 · 模板卡片单选高亮 · 字段结果可展开行 · 主按钮五态状态机", options: { color: C.textDark } },
    ], {
      x: 0.8, y: 4.0, w: 8.4, h: 0.95,
      fontSize: 12, fontFace: FONT_BODY, valign: "middle", margin: 0,
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 8);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 9: Low-Fidelity Prototype (Wireframe)
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "四、交互设计 · 低保真原型", 9);

    // ── Screen frame (wireframe mockup) ──
    const sx = 0.6, sy = 1.1, sw = 4.8, sh = 4.0;
    s.addShape("rect", {
      x: sx, y: sy, w: sw, h: sh,
      fill: { color: "F8FAFC" },
      line: { color: "94A3B8", width: 1.2 },
    });

    // Browser chrome dots (mock window controls)
    for (let d = 0; d < 3; d++) {
      s.addShape("oval", {
        x: sx + 0.1 + d * 0.12, y: sy + 0.06, w: 0.08, h: 0.08,
        fill: { color: d === 0 ? "EF4444" : d === 1 ? "F59E0B" : "10B981" },
      });
    }

    // ── Navigation bar ──
    s.addShape("rect", {
      x: sx + 0.08, y: sy + 0.2, w: sw - 0.16, h: 0.3,
      fill: { color: "E2E8F0" },
    });
    s.addText("AI 文档提取                           模板管理", {
      x: sx + 0.15, y: sy + 0.2, w: sw - 0.3, h: 0.3,
      fontSize: 8, fontFace: FONT_BODY, color: "475569", valign: "middle", margin: 0,
    });

    // ── Step 1: Upload ──
    const s1y = sy + 0.58;
    s.addShape("rect", {
      x: sx + 0.08, y: s1y, w: sw - 0.16, h: 0.75,
      fill: { color: C.white },
      line: { color: "CBD5E1", width: 0.5 },
    });
    s.addText("① 上传文件", {
      x: sx + 0.15, y: s1y + 0.03, w: 1.5, h: 0.18,
      fontSize: 7.5, fontFace: FONT_BODY, color: C.blue, bold: true, margin: 0,
    });
    // Dashed zone
    s.addShape("rect", {
      x: sx + 0.15, y: s1y + 0.24, w: sw - 0.46, h: 0.28,
      fill: { color: "F1F5F9" },
      line: { color: "94A3B8", width: 0.6, dashType: "dash" },
    });
    s.addText("📁 拖拽文件到此处，或点击上传", {
      x: sx + 0.15, y: s1y + 0.24, w: sw - 0.46, h: 0.28,
      fontSize: 7, fontFace: FONT_BODY, color: "94A3B8", align: "center", valign: "middle", margin: 0,
    });
    s.addText("已上传：身份证_张三.jpg  156KB  [预览缩略图]", {
      x: sx + 0.15, y: s1y + 0.55, w: sw - 0.46, h: 0.16,
      fontSize: 6.5, fontFace: FONT_BODY, color: "64748B", margin: 0,
    });

    // ── Step 2: Config ──
    const s2y = sy + 1.4;
    s.addShape("rect", {
      x: sx + 0.08, y: s2y, w: sw - 0.16, h: 1.65,
      fill: { color: C.white },
      line: { color: "CBD5E1", width: 0.5 },
    });
    s.addText("② 配置提取", {
      x: sx + 0.15, y: s2y + 0.03, w: 1.5, h: 0.18,
      fontSize: 7.5, fontFace: FONT_BODY, color: C.blue, bold: true, margin: 0,
    });
    // Preprocessing row
    s.addText("预处理 [开]  ☑ 文档检测  ☑ 倾斜矫正  ☑ 对比度", {
      x: sx + 0.15, y: s2y + 0.23, w: sw - 0.3, h: 0.16,
      fontSize: 6.5, fontFace: FONT_BODY, color: "64748B", margin: 0,
    });
    // Template cards (4 small boxes)
    const tLabels = ["身份证", "合同", "发票", "自定义"];
    tLabels.forEach((t, i) => {
      const cx = sx + 0.18 + i * 0.62;
      s.addShape("rect", {
        x: cx, y: s2y + 0.44, w: 0.55, h: 0.38,
        fill: { color: i < 3 ? "EFF6FF" : "F8FAFC" },
        line: { color: i < 3 ? "BFDBFE" : "CBD5E1", width: 0.4 },
      });
      s.addText(t + "\n" + (i < 3 ? ["9字段","8字段","8字段"][i] : ""), {
        x: cx, y: s2y + 0.44, w: 0.55, h: 0.38,
        fontSize: 6, fontFace: FONT_BODY, color: i < 3 ? "1D4ED8" : "64748B", align: "center", valign: "middle", margin: 0,
      });
    });
    // Field editor hint + mode section
    s.addText("自定义字段编辑器  │  识别模式：○ 视觉  ● OCR+LLM  │  ☑ Claude  ☑ GPT-4o", {
      x: sx + 0.15, y: s2y + 0.9, w: sw - 0.3, h: 0.3,
      fontSize: 6.5, fontFace: FONT_BODY, color: "64748B", valign: "middle", margin: 0,
    });
    // Extract button
    s.addShape("rect", {
      x: sx + sw / 2 - 0.45, y: s2y + 1.28, w: 0.9, h: 0.24,
      fill: { color: "93C5FD" },
    });
    s.addText("开始提取", {
      x: sx + sw / 2 - 0.45, y: s2y + 1.28, w: 0.9, h: 0.24,
      fontSize: 8, fontFace: FONT_BODY, color: C.white, align: "center", valign: "middle", margin: 0,
    });

    // ── Step 3: Results ──
    const s3y = sy + 3.12;
    s.addShape("rect", {
      x: sx + 0.08, y: s3y, w: sw - 0.16, h: 0.78,
      fill: { color: C.white },
      line: { color: "CBD5E1", width: 0.5 },
    });
    s.addText("③ 提取结果", {
      x: sx + 0.15, y: s3y + 0.02, w: 1.5, h: 0.16,
      fontSize: 7.5, fontFace: FONT_BODY, color: C.blue, bold: true, margin: 0,
    });
    // Result rows
    const rows = [
      { label: "姓名", val: "张三", conf: "92%", ok: true },
      { label: "合同编号", val: "HT-2024", conf: "55%", ok: false },
    ];
    rows.forEach((r, ri) => {
      const ry = s3y + 0.2 + ri * 0.2;
      s.addShape("rect", {
        x: sx + 0.12, y: ry, w: 0.03, h: 0.16,
        fill: { color: r.ok ? C.green : C.amber },
      });
      s.addText((r.ok ? "✓" : "⚠") + " " + r.label + "  " + r.val + "       置信度 " + r.conf + "  ▸", {
        x: sx + 0.18, y: ry, w: sw - 0.4, h: 0.16,
        fontSize: 7, fontFace: FONT_BODY, color: "475569", valign: "middle", margin: 0,
      });
    });
    // Bottom actions
    s.addText("[ 重新配置 ]                               [ 开始新任务 ]", {
      x: sx + 0.15, y: s3y + 0.58, w: sw - 0.3, h: 0.16,
      fontSize: 6.5, fontFace: FONT_BODY, color: "94A3B8", margin: 0,
    });

    // ── Wireframe caption ──
    s.addShape("rect", {
      x: sx, y: sy + sh + 0.05, w: sw, h: 0.3,
      fill: { color: "F1F5F9" },
      line: { color: "CBD5E1", width: 0.4 },
    });
    s.addText("首页三步工作流线框图（上传 → 配置 → 结果）", {
      x: sx, y: sy + sh + 0.05, w: sw, h: 0.3,
      fontSize: 8, fontFace: FONT_BODY, color: "64748B", align: "center", valign: "middle", margin: 0,
    });

    // ── Annotations on the right ──
    const ax = 5.7;
    const anns = [
      { title: "① 上传文件", desc: "拖拽/点击上传虚线区域，格式与大小校验，上传后显示文件名、大小和缩略图预览", y: 1.2 },
      { title: "② 配置提取", desc: "预处理开关及子选项 → 模板卡片网格（单选）→ 自定义字段编辑器 → 识别模式切换 → 模型勾选 → 主操作按钮", y: 2.0 },
      { title: "③ 提取结果", desc: "字段决议列表（左侧色条标识置信度等级）→ 可展开查看各模型子结果 → 底部操作栏", y: 3.5 },
    ];

    anns.forEach((a) => {
      s.addShape("rect", {
        x: ax, y: a.y, w: 0.04, h: 0.5,
        fill: { color: C.teal },
      });
      s.addText(a.title, {
        x: ax + 0.15, y: a.y, w: 3.8, h: 0.22,
        fontSize: 13, fontFace: FONT_TITLE, color: C.textDark, bold: true, margin: 0,
      });
      s.addText(a.desc, {
        x: ax + 0.15, y: a.y + 0.22, w: 3.9, h: 0.28,
        fontSize: 10, fontFace: FONT_BODY, color: C.textMed, margin: 0,
      });
    });

    // Key at bottom right
    s.addShape("rect", {
      x: ax, y: 4.3, w: 3.8, h: 0.7,
      fill: { color: C.white },
      shadow: { type: "outer", color: "000000", blur: 2, offset: 1, angle: 135, opacity: 0.05 },
    });
    s.addText("低保真原型设计要点", {
      x: ax + 0.1, y: 4.33, w: 3.6, h: 0.2,
      fontSize: 11, fontFace: FONT_TITLE, color: C.navy, bold: true, margin: 0,
    });
    s.addText([
      { text: "全部信息控制在两个页面内，无三级嵌套", options: { bullet: true, breakLine: true, fontSize: 9, color: C.textMed, fontFace: FONT_BODY } },
      { text: "三步进度线性推进，用户清晰感知当前位置", options: { bullet: true, fontSize: 9, color: C.textMed, fontFace: FONT_BODY } },
    ], {
      x: ax + 0.1, y: 4.53, w: 3.6, h: 0.45,
      paraSpaceAfter: 2, valign: "top",
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 9);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 10: Visual Design
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "四、视觉设计 · 色彩与字体系统", 10);

    // Color swatches
    const swatches = [
      { label: "品牌主色", hex: "3B82F6" },
      { label: "成功/确认", hex: "10B981" },
      { label: "警告/需确认", hex: "F59E0B" },
      { label: "危险/删除", hex: "EF4444" },
      { label: "页面背景", hex: "F8FAFC" },
      { label: "卡片底色", hex: "FFFFFF" },
      { label: "正文", hex: "1E293B" },
      { label: "辅助文字", hex: "64748B" },
    ];

    swatches.forEach((sw, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 0.6 + col * 2.2;
      const y = 1.1 + row * 1.1;

      // Color box
      s.addShape("rect", {
        x, y, w: 1.8, h: 0.6,
        fill: { color: sw.hex },
        line: sw.hex === "FFFFFF" ? { color: C.divider, width: 1 } : undefined,
      });
      // Label
      s.addText(sw.label + "  #" + sw.hex, {
        x, y: y + 0.6, w: 1.8, h: 0.3,
        fontSize: 9, fontFace: FONT_BODY, color: C.textMed, align: "center", margin: 0,
      });
    });

    // Typography section
    s.addText("字体系统", {
      x: 0.6, y: 3.0, w: 3, h: 0.35,
      fontSize: 15, fontFace: FONT_TITLE, color: C.navy, bold: true, margin: 0,
    });

    const typeData = [
      [
        { text: "层级", options: { bold: true, fill: { color: C.navy }, color: C.white, fontSize: 11, fontFace: FONT_BODY, align: "center", valign: "middle" } },
        { text: "字号", options: { bold: true, fill: { color: C.navy }, color: C.white, fontSize: 11, fontFace: FONT_BODY, align: "center", valign: "middle" } },
        { text: "字重", options: { bold: true, fill: { color: C.navy }, color: C.white, fontSize: 11, fontFace: FONT_BODY, align: "center", valign: "middle" } },
        { text: "应用", options: { bold: true, fill: { color: C.navy }, color: C.white, fontSize: 11, fontFace: FONT_BODY, align: "center", valign: "middle" } },
      ],
      ...([
        ["H1 页面标题", "24px", "Bold", "产品名"],
        ["H2 步骤标题", "20px", "SemiBold", "步骤标题"],
        ["H3 卡片标题", "16px", "SemiBold", "模板名、面板标题"],
        ["Body 正文", "14px", "Regular", "说明文字、字段值"],
        ["Caption", "12px", "Regular", "提示、文件大小"],
      ]).map((row, idx) => row.map((cell, cidx) => ({
        text: cell,
        options: {
          fontSize: 10,
          fontFace: FONT_BODY,
          color: C.textDark,
          fill: { color: idx % 2 === 0 ? C.white : "F1F5F9" },
          align: cidx === 0 ? "left" : "center",
          valign: "middle",
        },
      }))),
    ];

    s.addTable(typeData, {
      x: 0.6, y: 3.4, w: 8.8,
      colW: [2.0, 2.0, 2.0, 2.8],
      rowH: [0.3, 0.28, 0.28, 0.28, 0.28, 0.28],
      border: { pt: 0.5, color: C.divider },
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 10);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 11: Prototype Validation
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "五、原型验证 · 技术实现", 11);

    // Tech stack summary
    const techs = [
      { label: "前端框架", value: "Vue 3 + TypeScript + Vite" },
      { label: "后端框架", value: "Python FastAPI（异步）" },
      { label: "数据库", value: "SQLite + aiosqlite" },
      { label: "OCR引擎", value: "PaddleOCR 3.5" },
      { label: "图像处理", value: "OpenCV + Pillow" },
      { label: "AI模型", value: "Claude Opus 4 + GPT-4o" },
    ];

    // Left column: tech stack
    s.addText("技术栈", {
      x: 0.6, y: 1.1, w: 4, h: 0.35,
      fontSize: 16, fontFace: FONT_TITLE, color: C.navy, bold: true, margin: 0,
    });

    techs.forEach((t, i) => {
      const y = 1.55 + i * 0.38;
      s.addText(t.label + "：", {
        x: 0.7, y, w: 1.3, h: 0.32,
        fontSize: 11, fontFace: FONT_BODY, color: C.textMed, valign: "middle", margin: 0,
      });
      s.addText(t.value, {
        x: 2.0, y, w: 3.5, h: 0.32,
        fontSize: 11, fontFace: FONT_BODY, color: C.textDark, bold: true, valign: "middle", margin: 0,
      });
    });

    // Right column: implemented features
    s.addText("已实现功能", {
      x: 5.8, y: 1.1, w: 4, h: 0.35,
      fontSize: 16, fontFace: FONT_TITLE, color: C.navy, bold: true, margin: 0,
    });

    const implFeatures = [
      "文件上传与格式验证",
      "字段模板 CRUD",
      "视觉/OCR 双模式识别",
      "Claude + GPT-4o 并行调用",
      "字段级决议与置信度分类",
      "结构化结果展示与JSON导出",
      "三步图像预处理管道",
    ];

    const implText = implFeatures.map((f, idx) => ({
      text: f,
      options: {
        bullet: true,
        breakLine: idx < implFeatures.length - 1,
        fontSize: 12,
        color: C.textDark,
        fontFace: FONT_BODY,
      },
    }));
    s.addText(implText, {
      x: 5.8, y: 1.5, w: 3.8, h: 2.5,
      paraSpaceAfter: 4, valign: "top",
    });

    // Bottom: Validation result
    s.addShape("rect", {
      x: 0.6, y: 4.15, w: 8.8, h: 0.8,
      fill: { color: C.navy },
    });
    s.addText([
      { text: "技术验证结论：", options: { bold: true, color: C.teal } },
      { text: "多模型决议架构可行有效。双模型输出一致时准确率显著优于单模型；存在分歧时，置信度机制能有效识别并标记争议字段，实现「精准感知、可信决议、风险可控」", options: { color: "B0C4DE" } },
    ], {
      x: 0.8, y: 4.15, w: 8.4, h: 0.8,
      fontSize: 12, fontFace: FONT_BODY, valign: "middle", margin: 0,
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 11);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 12: Business Value
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "一、需求分析 · 商业模式", 12);

    const models = [
      {
        title: "社区版（免费）",
        price: "开源免费",
        points: ["源码开放，功能完整", "用户自行部署+API Key", "GitHub社区获客"],
        color: C.blue,
        icon: icons.laptop,
      },
      {
        title: "专业版（订阅制）",
        price: "订阅收费",
        points: ["预配置模型调用额度", "一键云端部署", "优先技术支持"],
        color: C.teal,
        icon: icons.rocket,
      },
      {
        title: "企业版（定制化）",
        price: "定制报价",
        points: ["私有化部署", "垂域模型微调(SFT)", "业务系统API集成"],
        color: C.amber,
        icon: icons.server,
      },
    ];

    models.forEach((m, i) => {
      const x = 0.4 + i * 3.2;
      const cardW = 2.9;

      s.addShape("rect", {
        x, y: 1.2, w: cardW, h: 3.0,
        fill: { color: C.white },
        shadow: { type: "outer", color: "000000", blur: 4, offset: 2, angle: 135, opacity: 0.08 },
      });

      // Top accent
      s.addShape("rect", {
        x, y: 1.2, w: cardW, h: 0.05,
        fill: { color: m.color },
      });

      // Icon
      s.addImage({ data: m.icon, x: x + cardW / 2 - 0.2, y: 1.45, w: 0.4, h: 0.4 });

      // Title
      s.addText(m.title, {
        x, y: 1.9, w: cardW, h: 0.35,
        fontSize: 16, fontFace: FONT_TITLE, color: C.textDark, bold: true, align: "center", valign: "middle", margin: 0,
      });

      // Price
      s.addShape("rect", {
        x: x + 0.6, y: 2.3, w: cardW - 1.2, h: 0.28,
        fill: { color: m.color },
        rectRadius: 0.14,
      });
      s.addText(m.price, {
        x: x + 0.6, y: 2.3, w: cardW - 1.2, h: 0.28,
        fontSize: 11, fontFace: FONT_BODY, color: C.white, bold: true, align: "center", valign: "middle", margin: 0,
      });

      // Points
      const ptText = m.points.map((p, idx) => ({
        text: p,
        options: {
          bullet: { code: "2713" },
          breakLine: idx < m.points.length - 1,
          fontSize: 12,
          color: C.textDark,
          fontFace: FONT_BODY,
        },
      }));
      s.addText(ptText, {
        x: x + 0.2, y: 2.75, w: cardW - 0.4, h: 1.2,
        paraSpaceAfter: 4, valign: "top",
      });
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 12);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 13: Summary & Contributions
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bgLight };
    addSectionHeader(s, "总结与展望", 13);

    // Summary box
    s.addShape("rect", {
      x: 0.6, y: 1.1, w: 8.8, h: 2.8,
      fill: { color: C.white },
      shadow: { type: "outer", color: "000000", blur: 4, offset: 2, angle: 135, opacity: 0.06 },
    });

    s.addShape("rect", {
      x: 0.6, y: 1.1, w: 0.06, h: 2.8,
      fill: { color: C.teal },
    });

    s.addText("论文工作总结", {
      x: 0.85, y: 1.15, w: 4, h: 0.35,
      fontSize: 16, fontFace: FONT_TITLE, color: C.teal, bold: true, margin: 0,
    });

    const summaryItems = [
      "需求分析：完成两类用户画像与深度需求分析、三梯队竞品对比与四维差异化定位、P0/P1/P2三级功能需求定义",
      "交互设计：设计「三步线性流」信息架构，产出完整的低保真线框与5组关键交互的高保真规则说明",
      "视觉设计：确立「蓝主+绿/黄语义色」色彩系统，完成4个关键界面的视觉描述与完整标注切图规范",
      "原型验证：基于Vue 3+FastAPI技术栈实现可运行Demo，验证多模型决议架构的有效性",
    ];

    const sumText = summaryItems.map((item, idx) => ({
      text: item,
      options: {
        bullet: true,
        breakLine: idx < summaryItems.length - 1,
        fontSize: 12,
        color: C.textDark,
        fontFace: FONT_BODY,
      },
    }));
    s.addText(sumText, {
      x: 0.85, y: 1.55, w: 8.3, h: 2.2,
      paraSpaceAfter: 6, valign: "top",
    });

    // Future work
    s.addText("未来展望", {
      x: 0.6, y: 4.1, w: 3, h: 0.35,
      fontSize: 16, fontFace: FONT_TITLE, color: C.blue, bold: true, margin: 0,
    });

    const futureItems = [
      { label: "RAG增强", desc: "历史提取记录构建领域知识向量库" },
      { label: "模型微调", desc: "LoRA参数高效微调适配垂域" },
      { label: "Agent升级", desc: "多模型并行 → 多智能体协同架构" },
    ];

    futureItems.forEach((f, i) => {
      const x = 0.6 + i * 3.1;
      s.addShape("rect", {
        x, y: 4.5, w: 2.8, h: 0.5,
        fill: { color: C.blueLight },
      });
      s.addText(f.label, {
        x: x + 0.1, y: 4.5, w: 0.8, h: 0.5,
        fontSize: 12, fontFace: FONT_TITLE, color: C.blue, bold: true, valign: "middle", margin: 0,
      });
      s.addText(f.desc, {
        x: x + 0.85, y: 4.5, w: 1.85, h: 0.5,
        fontSize: 11, fontFace: FONT_BODY, color: C.textMed, valign: "middle", margin: 0,
      });
    });

    addFooter(s, "AI 文档信息智能提取平台 · 产品设计论文答辩", 13);
  }

  // ════════════════════════════════════════════════════════════════
  // SLIDE 14: Thank You / Q&A
  // ════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.navy };

    // Decorative circles
    s.addShape("oval", {
      x: -2, y: -2, w: 5, h: 5,
      fill: { color: C.teal, transparency: 88 },
    });
    s.addShape("oval", {
      x: 7.5, y: 3, w: 4, h: 4,
      fill: { color: C.blue, transparency: 85 },
    });
    s.addShape("oval", {
      x: 8.5, y: -0.5, w: 2, h: 2,
      fill: { color: C.teal, transparency: 90 },
    });

    // Icon
    s.addImage({ data: icons.question, x: 4.55, y: 1.2, w: 0.9, h: 0.9 });

    s.addText("感谢聆听", {
      x: 1, y: 2.2, w: 8, h: 0.8,
      fontSize: 40, fontFace: FONT_TITLE, color: C.white, bold: true, align: "center", valign: "middle", margin: 0,
    });

    s.addText("欢迎提问与指导", {
      x: 1, y: 3.0, w: 8, h: 0.6,
      fontSize: 22, fontFace: FONT_BODY, color: C.teal, align: "center", valign: "middle", margin: 0,
    });

    s.addText("AI 文档信息智能提取平台 · 产品设计论文答辩", {
      x: 1, y: 4.5, w: 8, h: 0.4,
      fontSize: 13, fontFace: FONT_BODY, color: C.textLight, align: "center", valign: "middle", margin: 0,
    });
  }

  // ─── Save ───────────────────────────────────────────────────────
  const outPath = "d:\\code\\personal\\ai\\file-keyword-extract\\output\\答辩PPT-产品设计论文.pptx";
  await pres.writeFile({ fileName: outPath });
  console.log("PPT generated: " + outPath);
}

main().catch(console.error);
