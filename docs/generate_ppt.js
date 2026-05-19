const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const {
  FaUsers, FaChartBar, FaCogs, FaProjectDiagram, FaBrain,
  FaLayerGroup, FaCheckDouble, FaServer, FaChartLine, FaPaintBrush,
  FaGem, FaLightbulb, FaArrowRight, FaCheckCircle, FaStar,
  FaUserTie, FaUserFriends, FaUser, FaDatabase, FaMicrochip,
  FaHandshake, FaShieldAlt, FaRocket, FaThLarge, FaSitemap,
  FaFileAlt, FaMobileAlt, FaPalette, FaRulerCombined
} = require("react-icons/fa");

function renderIconSvg(IconComponent, color = "#000000", size = 256) {
  return ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComponent, { color, size: String(size) })
  );
}

async function iconToBase64Png(IconComponent, color, size = 256) {
  const svg = renderIconSvg(IconComponent, color, size);
  const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + pngBuffer.toString("base64");
}

const C = {
  navy: "1B2A4A", navyLight: "1E3A5F", blue: "3B82F6",
  sky: "0EA5E9", skyLight: "E0F2FE", white: "FFFFFF",
  offWhite: "F8FAFC", lightGray: "F1F5F9", gray: "94A3B8",
  darkText: "1E293B", muted: "64748B", border: "E2E8F0",
  green: "10B981", amber: "F59E0B", cardBg: "FFFFFF",
};

const mkShadow = () => ({ type: "outer", color: "000000", blur: 8, offset: 2, angle: 135, opacity: 0.08 });
const mkShadowHeavy = () => ({ type: "outer", color: "000000", blur: 12, offset: 3, angle: 135, opacity: 0.12 });

function hex(c) { return { color: c }; }

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.author = "AI Docs Agent";
  pres.title = "AI文档信息智能提取智能体 — 产品设计";

  // Pre-render icons
  const icons = {};
  const iconDefs = [
    ["users", FaUsers, "#3B82F6"], ["chart", FaChartBar, "#3B82F6"],
    ["cogs", FaCogs, "#3B82F6"], ["flow", FaProjectDiagram, "#3B82F6"],
    ["brain", FaBrain, "#3B82F6"], ["layers", FaLayerGroup, "#3B82F6"],
    ["check", FaCheckDouble, "#3B82F6"], ["server", FaServer, "#3B82F6"],
    ["chartLine", FaChartLine, "#3B82F6"], ["paint", FaPaintBrush, "#3B82F6"],
    ["gem", FaGem, "#3B82F6"], ["light", FaLightbulb, "#F59E0B"],
    ["arrow", FaArrowRight, "#3B82F6"], ["checkCircle", FaCheckCircle, "#10B981"],
    ["star", FaStar, "#F59E0B"], ["userTie", FaUserTie, "#3B82F6"],
    ["userFriends", FaUserFriends, "#3B82F6"], ["user", FaUser, "#3B82F6"],
    ["db", FaDatabase, "#3B82F6"], ["chip", FaMicrochip, "#3B82F6"],
    ["handshake", FaHandshake, "#3B82F6"], ["shield", FaShieldAlt, "#3B82F6"],
    ["rocket", FaRocket, "#3B82F6"], ["thLarge", FaThLarge, "#3B82F6"],
    ["sitemap", FaSitemap, "#3B82F6"], ["fileAlt", FaFileAlt, "#3B82F6"],
    ["mobileAlt", FaMobileAlt, "#3B82F6"], ["palette", FaPalette, "#3B82F6"],
    ["ruler", FaRulerCombined, "#3B82F6"],
    ["usersW", FaUsers, "#FFFFFF"], ["gemW", FaGem, "#FFFFFF"],
    ["brainW", FaBrain, "#FFFFFF"], ["rocketW", FaRocket, "#FFFFFF"],
  ];
  for (const [name, comp, color] of iconDefs) {
    icons[name] = await iconToBase64Png(comp, color);
  }

  // ══════════════════════════════════════════
  // SLIDE 1: Cover
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.navy };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });
    slide.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 1.2, w: 0.08, h: 2.8, fill: hex(C.sky) });

    slide.addText("AI 文档信息智能提取智能体", {
      x: 1.2, y: 1.3, w: 8, h: 1.0,
      fontSize: 36, fontFace: "Arial Black", color: C.white, bold: true, margin: 0,
    });
    slide.addText("基于多模态大语言模型与多模型决议的产品设计", {
      x: 1.2, y: 2.3, w: 7.5, h: 0.6,
      fontSize: 18, fontFace: "Microsoft YaHei", color: "CBD5E1", margin: 0,
    });
    slide.addShape(pres.shapes.RECTANGLE, { x: 1.2, y: 3.1, w: 3, h: 0.04, fill: hex(C.blue) });
    slide.addText("2026", {
      x: 1.2, y: 3.4, w: 3, h: 0.5,
      fontSize: 14, fontFace: "Calibri", color: C.sky, margin: 0,
    });
    slide.addImage({ data: icons.gemW, x: 8.8, y: 4.2, w: 0.7, h: 0.7 });
  }

  // ══════════════════════════════════════════
  // SLIDE 2: TOC (hierarchical)
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("目 录", {
      x: 0.6, y: 0.3, w: 4, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    const sections = [
      {
        label: "需求分析",
        items: ["用户分析", "竞品分析", "需求整理", "核心流程", "技术分析", "商业市场分析"],
        color: C.blue,
      },
      {
        label: "交互设计",
        items: ["信息架构", "业务流程", "页面流程", "低保真原型", "高保真原型", "交互说明"],
        color: C.sky,
      },
      {
        label: "视觉设计",
        items: ["视觉概念稿", "视觉设计图", "标注切图"],
        color: C.green,
      },
    ];

    sections.forEach((sec, si) => {
      const sx = 0.6 + si * 3.2;
      // Section header
      slide.addShape(pres.shapes.RECTANGLE, {
        x: sx, y: 1.2, w: 2.8, h: 0.45,
        fill: hex(sec.color),
      });
      slide.addText(sec.label, {
        x: sx, y: 1.2, w: 2.8, h: 0.45,
        fontSize: 12, fontFace: "Microsoft YaHei", color: C.white, bold: true,
        align: "center", valign: "middle", margin: 0,
      });

      sec.items.forEach((item, ii) => {
        const iy = 1.85 + ii * 0.48;
        // Dot
        slide.addShape(pres.shapes.OVAL, {
          x: sx + 0.3, y: iy + 0.12, w: 0.18, h: 0.18,
          fill: hex(sec.color),
        });
        slide.addText(item, {
          x: sx + 0.6, y: iy, w: 2.3, h: 0.42,
          fontSize: 11, fontFace: "Microsoft YaHei", color: C.darkText, valign: "middle", margin: 0,
        });
      });

      // Bottom accent line
      const lastY = 1.85 + sec.items.length * 0.48;
      slide.addShape(pres.shapes.RECTANGLE, {
        x: sx + 0.3, y: lastY + 0.05, w: 2.2, h: 0.015,
        fill: hex(C.lightGray),
      });
    });

    // Summary & thanks items at bottom
    slide.addShape(pres.shapes.RECTANGLE, {
      x: 0.6, y: 4.6, w: 8.8, h: 0.45,
      fill: hex(C.skyLight),
    });
    slide.addText("总结与展望   ｜   谢谢", {
      x: 0.6, y: 4.6, w: 8.8, h: 0.45,
      fontSize: 12, fontFace: "Microsoft YaHei", color: C.navy, bold: true,
      align: "center", valign: "middle", margin: 0,
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 3: 用户分析
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.offWhite };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("用户分析", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });
    slide.addText("三类核心用户群体", {
      x: 0.6, y: 0.85, w: 5, h: 0.35,
      fontSize: 13, fontFace: "Microsoft YaHei", color: C.muted, margin: 0,
    });

    const users = [
      {
        icon: "userTie", title: "金融与担保机构\n业务审核人员",
        desc: "代偿补偿审核场景，数万笔在保项目\n每笔约40项核验要点",
        needs: ["提取精度（数字零差错）", "垂域术语理解能力", "审核可追溯性", "批量效率"],
      },
      {
        icon: "userFriends", title: "行政与财务\n从业人员",
        desc: "日均30-50份报销凭证\n每份3-5分钟录入",
        needs: ["高准确率", "操作效率", "数据安全本地化"],
      },
      {
        icon: "user", title: "个人开发者与\n小微企业主",
        desc: "商业OCR成本高\n字段模板固定",
        needs: ["低成本", "灵活定义字段", "本地部署"],
      },
    ];

    const cardW = 2.7, cardH = 3.8, gap = 0.3;

    users.forEach((u, i) => {
      const x = 0.6 + i * (cardW + gap), y = 1.4;
      slide.addShape(pres.shapes.RECTANGLE, { x, y, w: cardW, h: cardH, fill: hex(C.cardBg), shadow: mkShadow() });
      slide.addShape(pres.shapes.RECTANGLE, { x, y, w: cardW, h: 0.06, fill: hex([C.blue, C.green, C.amber][i]) });
      slide.addImage({ data: icons[u.icon], x: x + 0.3, y: y + 0.3, w: 0.45, h: 0.45 });
      slide.addText(u.title, { x: x + 0.3, y: y + 0.85, w: cardW - 0.6, h: 0.7, fontSize: 13, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, valign: "top", margin: 0 });
      slide.addText(u.desc, { x: x + 0.3, y: y + 1.6, w: cardW - 0.6, h: 0.65, fontSize: 10, fontFace: "Microsoft YaHei", color: C.muted, valign: "top", margin: 0 });
      slide.addText("核心诉求", { x: x + 0.3, y: y + 2.3, w: cardW - 0.6, h: 0.3, fontSize: 10, fontFace: "Microsoft YaHei", color: C.blue, bold: true, margin: 0 });
      const needLines = u.needs.map((n, ni) => ({
        text: n,
        options: { bullet: true, breakLine: ni < u.needs.length - 1, fontSize: 9, fontFace: "Microsoft YaHei", color: C.darkText },
      }));
      slide.addText(needLines, { x: x + 0.3, y: y + 2.6, w: cardW - 0.6, h: 1.0, valign: "top", margin: 0, paraSpaceAfter: 2 });
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 4: 竞品分析
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("竞品分析与差异化定位", {
      x: 0.6, y: 0.3, w: 6, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    const headerOpts = { fill: hex(C.navy), color: C.white, bold: true, fontSize: 11, fontFace: "Microsoft YaHei", align: "center", valign: "middle" };
    const cellOpts = { fontSize: 10, fontFace: "Microsoft YaHei", color: C.darkText, valign: "middle", align: "center" };
    const cellOptsL = { fontSize: 10, fontFace: "Microsoft YaHei", color: C.darkText, valign: "middle", align: "left" };
    const altRow = { fill: hex(C.offWhite) };

    const tableRows = [
      [{ text: "类别", options: headerOpts }, { text: "代表产品", options: headerOpts }, { text: "核心不足", options: headerOpts }],
      [{ text: "云服务 API", options: { ...cellOpts, bold: true } }, { text: "百度OCR / 腾讯云OCR / 阿里云OCR", options: cellOptsL }, { text: "按量计费成本高，字段模板固定", options: cellOpts }],
      [{ text: "传统 OCR 软件", options: { ...cellOpts, bold: true, ...altRow } }, { text: "ABBYY / 天若OCR / 万兴OCR", options: { ...cellOptsL, ...altRow } }, { text: "仅输出文本，无结构化提取", options: { ...cellOpts, ...altRow } }],
      [{ text: "AI 大模型直接调用", options: { ...cellOpts, bold: true } }, { text: "ChatGPT Vision / Claude", options: cellOptsL }, { text: "无批量处理，无交叉验证", options: cellOpts }],
    ];

    slide.addTable(tableRows, { x: 0.6, y: 1.2, w: 8.8, colW: [1.8, 3.5, 3.5], border: { pt: 0.5, color: C.border }, rowH: [0.4, 0.4, 0.4, 0.4] });

    slide.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 3.0, w: 8.8, h: 2.1, fill: hex(C.skyLight), shadow: mkShadow() });
    slide.addText("四维差异化定位", { x: 0.9, y: 3.15, w: 4, h: 0.4, fontSize: 14, fontFace: "Microsoft YaHei", color: C.navy, bold: true, margin: 0 });

    const dims = [
      { label: "本地部署", desc: "代码开源、数据本地存储" },
      { label: "多模型决议", desc: "2-3个模型并行，字段级共识" },
      { label: "模板系统", desc: "预置模板 + 自定义字段" },
      { label: "双模式识别", desc: "视觉直传 / OCR增强LLM" },
    ];
    dims.forEach((d, i) => {
      const x = 0.9 + i * 2.15;
      slide.addShape(pres.shapes.OVAL, { x, y: 3.65, w: 0.35, h: 0.35, fill: hex(C.blue) });
      slide.addText(String(i + 1), { x, y: 3.65, w: 0.35, h: 0.35, fontSize: 12, color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });
      slide.addText(d.label, { x: x + 0.45, y: 3.6, w: 1.6, h: 0.45, fontSize: 13, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, valign: "middle", margin: 0 });
      slide.addText(d.desc, { x: x + 0.45, y: 4.0, w: 1.6, h: 0.4, fontSize: 9, fontFace: "Microsoft YaHei", color: C.muted, margin: 0 });
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 5: 需求整理（P0 功能）
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.offWhite };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("需求整理", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });
    slide.addText("P0 — MVP 必备功能", {
      x: 0.6, y: 0.85, w: 5, h: 0.35,
      fontSize: 13, fontFace: "Microsoft YaHei", color: C.muted, margin: 0,
    });

    const features = [
      { icon: "layers", title: "文件上传", desc: "拖拽/点击上传，支持 JPG/PNG/PDF，≤20MB" },
      { icon: "db", title: "字段模板管理", desc: "预置身份证/合同/发票模板，支持自定义字段" },
      { icon: "chip", title: "双模式识别", desc: "视觉直传模式 / OCR+LLM增强模式，一键切换" },
      { icon: "check", title: "多模型并行与决议", desc: "1-3个模型并行调用，跨模型相似度计算" },
      { icon: "gem", title: "结构化结果展示", desc: "字段决议列表 + 置信度 + JSON导出" },
    ];

    const cardW = 1.5, cardH = 3.2, gap = 0.2;
    features.forEach((f, i) => {
      const x = 0.6 + i * (cardW + gap), y = 1.5;
      slide.addShape(pres.shapes.RECTANGLE, { x, y, w: cardW, h: cardH, fill: hex(C.cardBg), shadow: mkShadow() });
      slide.addShape(pres.shapes.OVAL, { x: x + (cardW - 0.6) / 2, y: y + 0.3, w: 0.6, h: 0.6, fill: hex(C.skyLight) });
      slide.addImage({ data: icons[f.icon], x: x + (cardW - 0.35) / 2, y: y + 0.42, w: 0.35, h: 0.35 });
      slide.addText(f.title, { x: x + 0.15, y: y + 1.1, w: cardW - 0.3, h: 0.4, fontSize: 12, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, align: "center", valign: "middle", margin: 0 });
      slide.addText(f.desc, { x: x + 0.15, y: y + 1.6, w: cardW - 0.3, h: 1.3, fontSize: 9, fontFace: "Microsoft YaHei", color: C.muted, align: "center", valign: "top", margin: 0 });
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 6: 核心流程
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("核心业务流程", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    const steps = [
      { icon: "layers", title: "上传感知", desc: "拖拽上传\n图像预处理\n格式校验" },
      { icon: "cogs", title: "配置规划", desc: "选择模板\n自定义字段\n切换模式与模型" },
      { icon: "brain", title: "并行执行", desc: "多模型同步调用\nQwen / MiMo /\nDeepSeek / 智谱" },
      { icon: "check", title: "决议输出", desc: "字段级相似度\n三档置信度\n结构化结果" },
    ];

    const boxW = 1.7, boxH = 2.8, gap = 0.2, startX = 0.45, arrowW = 0.4;
    steps.forEach((s, i) => {
      const x = startX + i * (boxW + gap + arrowW);
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: boxW, h: boxH, fill: hex(C.cardBg), shadow: mkShadow() });
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: boxW, h: 0.06, fill: [C.blue, C.sky, C.green, C.amber][i] });
      slide.addShape(pres.shapes.OVAL, { x: x + 0.15, y: 1.55, w: 0.35, h: 0.35, fill: [C.blue, C.sky, C.green, C.amber][i] });
      slide.addText(String(i + 1), { x: x + 0.15, y: 1.55, w: 0.35, h: 0.35, fontSize: 12, color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });
      slide.addText(s.title, { x: x + 0.15, y: 2.0, w: boxW - 0.3, h: 0.45, fontSize: 14, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, margin: 0 });
      slide.addText(s.desc, { x: x + 0.15, y: 2.5, w: boxW - 0.3, h: 1.3, fontSize: 10, fontFace: "Microsoft YaHei", color: C.muted, valign: "top", margin: 0 });
      if (i < steps.length - 1) {
        slide.addImage({ data: icons.arrow, x: x + boxW + 0.1, y: 2.4, w: 0.3, h: 0.3 });
      }
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 7: 技术分析-1 (Tech Architecture)
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.offWhite };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("技术分析 — 架构总览", {
      x: 0.6, y: 0.3, w: 6, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    const techs = [
      { icon: "brain", title: "多模态LLM", desc: "Qwen / MiMo 默认\n支持 DeepSeek / 智谱GLM\nClaude / GPT-4o" },
      { icon: "chip", title: "PaddleOCR", desc: "中文OCR前置引擎\n文字+坐标提取\n异步线程封装" },
      { icon: "check", title: "多模型决议", desc: "字段级相似度矩阵\n三档置信度分类\n加权共识计算" },
      { icon: "cogs", title: "适配器模式", desc: "统一抽象接口\n@register_adapter\n扩展仅需50行代码" },
    ];

    const cardW = 2.0, cardH = 2.3, gap = 0.3;
    techs.forEach((t, i) => {
      const x = 0.6 + i * (cardW + gap), y = 1.2;
      slide.addShape(pres.shapes.RECTANGLE, { x, y, w: cardW, h: cardH, fill: hex(C.cardBg), shadow: mkShadow() });
      slide.addImage({ data: icons[t.icon], x: x + 0.2, y: y + 0.2, w: 0.4, h: 0.4 });
      slide.addText(t.title, { x: x + 0.7, y: y + 0.2, w: cardW - 0.9, h: 0.4, fontSize: 13, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, valign: "middle", margin: 0 });
      slide.addText(t.desc, { x: x + 0.2, y: y + 0.8, w: cardW - 0.4, h: 1.3, fontSize: 9, fontFace: "Microsoft YaHei", color: C.muted, valign: "top", margin: 0 });
    });

    // Bottom: Tech stack callout
    slide.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 3.8, w: 8.8, h: 1.3, fill: hex(C.navy), shadow: mkShadowHeavy() });
    slide.addText("系统技术栈", { x: 0.9, y: 3.95, w: 3, h: 0.35, fontSize: 12, fontFace: "Microsoft YaHei", color: C.white, bold: true, margin: 0 });
    slide.addText("Vue 3 + TypeScript + Vite  ｜  FastAPI (Python)  ｜  SQLite + aiosqlite  ｜  PaddleOCR + OpenCV", {
      x: 0.9, y: 4.3, w: 8.2, h: 0.6, fontSize: 11, fontFace: "Microsoft YaHei", color: C.gray, valign: "middle", margin: 0,
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 8: 技术分析-2 (Models + Consensus)
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.offWhite };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("技术分析 — 多模型决议", {
      x: 0.6, y: 0.3, w: 6, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    // Top: 3 model boxes
    const modelBoxes = [
      { label: "Qwen", val: "提取结果A" },
      { label: "MiMo", val: "提取结果B" },
      { label: "DeepSeek", val: "提取结果C" },
    ];
    modelBoxes.forEach((m, i) => {
      const x = 0.8 + i * 3.0;
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.2, w: 2.5, h: 0.9, fill: hex(C.white), shadow: mkShadow() });
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.2, w: 0.06, h: 0.9, fill: [C.blue, C.green, C.amber][i] });
      slide.addText(m.label, { x: x + 0.2, y: 1.25, w: 2.1, h: 0.35, fontSize: 12, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, margin: 0 });
      slide.addText(m.val, { x: x + 0.2, y: 1.6, w: 2.1, h: 0.35, fontSize: 10, fontFace: "Microsoft YaHei", color: C.muted, margin: 0 });
    });

    // Down arrows
    for (let i = 0; i < 3; i++) {
      slide.addShape(pres.shapes.LINE, { x: 2.05 + i * 3.0, y: 2.1, w: 0, h: 0.3, line: { color: C.gray, width: 1.5 } });
    }

    // Similarity matrix
    slide.addShape(pres.shapes.RECTANGLE, { x: 1.5, y: 2.5, w: 7, h: 1.4, fill: hex(C.white), shadow: mkShadow() });
    slide.addShape(pres.shapes.RECTANGLE, { x: 1.5, y: 2.5, w: 7, h: 0.06, fill: hex(C.blue) });
    slide.addText("字段级相似度矩阵", { x: 1.8, y: 2.65, w: 3, h: 0.35, fontSize: 12, fontFace: "Microsoft YaHei", color: C.navy, bold: true, margin: 0 });
    slide.addText([
      { text: "对每个字段构建 N×N 相似度矩阵，通过 Levenshtein + Jaccard 综合计算", options: { breakLine: true, fontSize: 10, fontFace: "Microsoft YaHei", color: C.darkText } },
      { text: "选出平均相似度最高的模型输出作为决议值", options: { breakLine: true, fontSize: 10, fontFace: "Microsoft YaHei", color: C.darkText } },
    ], { x: 1.8, y: 3.05, w: 6.4, h: 0.7, valign: "top", margin: 0, paraSpaceAfter: 3 });

    // Bottom: consensus output + confidence tiers
    slide.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 4.15, w: 4.2, h: 0.85, fill: hex(C.navy), shadow: mkShadow() });
    slide.addText("共识决议输出  ✅  置信度评分", { x: 0.6, y: 4.15, w: 4.2, h: 0.85, fontSize: 13, color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });

    slide.addShape(pres.shapes.RECTANGLE, { x: 5.2, y: 4.15, w: 4.4, h: 0.85, fill: hex(C.white), shadow: mkShadow() });
    slide.addText("≥0.9 自动采纳  ｜  0.6-0.9 多数投票  ｜  <0.6 人工确认", {
      x: 5.2, y: 4.15, w: 4.4, h: 0.85,
      fontSize: 10, fontFace: "Microsoft YaHei", color: C.darkText, align: "center", valign: "middle", margin: 0,
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 9: 商业市场分析
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.offWhite };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("商业市场分析", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    // Market size
    slide.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 1.2, w: 4.2, h: 2.0, fill: hex(C.navy), shadow: mkShadowHeavy() });
    slide.addText("$35亿", { x: 0.6, y: 1.35, w: 4.2, h: 0.8, fontSize: 44, color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });
    slide.addText("2026年全球IDP市场规模", { x: 0.6, y: 2.2, w: 4.2, h: 0.4, fontSize: 12, fontFace: "Microsoft YaHei", color: C.gray, align: "center", valign: "middle", margin: 0 });
    slide.addText("年复合增长率 CAGR > 30%", { x: 0.6, y: 2.6, w: 4.2, h: 0.4, fontSize: 12, fontFace: "Microsoft YaHei", color: C.sky, align: "center", valign: "middle", bold: true, margin: 0 });

    // Business model
    slide.addShape(pres.shapes.RECTANGLE, { x: 5.2, y: 1.2, w: 4.4, h: 2.0, fill: hex(C.cardBg), shadow: mkShadow() });
    slide.addText("商业模式", { x: 5.5, y: 1.35, w: 3, h: 0.35, fontSize: 13, fontFace: "Microsoft YaHei", color: C.navy, bold: true, margin: 0 });
    const bizModels = [
      { tier: "社区版", price: "免费开源", desc: "功能完整，自行部署" },
      { tier: "专业版", price: "订阅制", desc: "预配置额度，优先支持" },
      { tier: "企业版", price: "定制化", desc: "私有化部署，垂域微调" },
    ];
    bizModels.forEach((bm, i) => {
      const by = 1.8 + i * 0.4;
      slide.addText(`${bm.tier}  ${bm.price}`, { x: 5.5, y: by, w: 1.8, h: 0.3, fontSize: 10, fontFace: "Microsoft YaHei", color: C.darkText, bold: i === 0, margin: 0 });
      slide.addText(bm.desc, { x: 7.3, y: by, w: 2.0, h: 0.3, fontSize: 10, fontFace: "Microsoft YaHei", color: C.muted, margin: 0 });
    });

    // Target market
    slide.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 3.4, w: 8.8, h: 1.6, fill: hex(C.cardBg), shadow: mkShadow() });
    slide.addText("目标市场优先级", { x: 0.9, y: 3.55, w: 4, h: 0.35, fontSize: 13, fontFace: "Microsoft YaHei", color: C.navy, bold: true, margin: 0 });
    const targets = [
      { label: "中文文档处理", desc: "利用PaddleOCR+Qwen中文优势" },
      { label: "泛亚太市场", desc: "多语言文档提取需求" },
      { label: "全球市场", desc: "开源社区积累口碑" },
    ];
    targets.forEach((t, i) => {
      const tx = 0.9 + i * 2.9;
      slide.addShape(pres.shapes.OVAL, { x: tx, y: 4.0, w: 0.3, h: 0.3, fill: hex(C.blue) });
      slide.addText(String(i + 1), { x: tx, y: 4.0, w: 0.3, h: 0.3, fontSize: 10, color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });
      slide.addText(t.label, { x: tx + 0.4, y: 4.1, w: 1.5, h: 0.4, fontSize: 11, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, valign: "middle", margin: 0 });
      slide.addText(t.desc, { x: tx + 0.4, y: 4.5, w: 2.5, h: 0.4, fontSize: 9, fontFace: "Microsoft YaHei", color: C.muted, margin: 0 });
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 10: 信息架构
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("信息架构", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    // IA diagram
    slide.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 1.2, w: 8.8, h: 3.8, fill: hex(C.skyLight), shadow: mkShadow() });

    slide.addText("扁平化信息架构，全部控制在两个顶级页面内", {
      x: 0.9, y: 1.35, w: 8, h: 0.35,
      fontSize: 13, fontFace: "Microsoft YaHei", color: C.navy, bold: true, margin: 0,
    });

    // Main page
    const mainPages = [
      { title: "首页工作台（三步流程）", items: ["上传文件 → 预处理预览", "选择模板 → 配置字段", "切换模式 → 勾选模型", "查看提取结果 → 导出"] },
      { title: "模板管理页", items: ["预置模板列表（身份证/合同/发票）", "自定义模板：字段名称 + 类型 + 示例", "模板编辑：增删字段、调整顺序"] },
    ];

    mainPages.forEach((p, i) => {
      const px = 0.9 + i * 4.6;
      slide.addShape(pres.shapes.RECTANGLE, { x: px, y: 1.9, w: 4.2, h: 0.45, fill: hex(C.blue) });
      slide.addText(p.title, { x: px, y: 1.9, w: 4.2, h: 0.45, fontSize: 11, fontFace: "Microsoft YaHei", color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });

      p.items.forEach((item, ii) => {
        const iy = 2.5 + ii * 0.55;
        slide.addShape(pres.shapes.RECTANGLE, { x: px, y: iy, w: 4.2, h: 0.42, fill: hex(C.white) });
        slide.addShape(pres.shapes.RECTANGLE, { x: px, y: iy, w: 0.05, h: 0.42, fill: hex(C.sky) });
        slide.addText(item, { x: px + 0.2, y: iy, w: 3.8, h: 0.42, fontSize: 10, fontFace: "Microsoft YaHei", color: C.darkText, valign: "middle", margin: 0 });
      });
    });

    // Arrow between pages
    slide.addImage({ data: icons.arrow, x: 4.65, y: 2.0, w: 0.3, h: 0.3 });
  }

  // ══════════════════════════════════════════
  // SLIDE 11: 业务流程 (用户视角)
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("业务流程 — 用户视角", {
      x: 0.6, y: 0.3, w: 6, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    const userSteps = [
      { title: "1. 上传文档", desc: "拖拽或点击选择文件\n系统自动校验格式\n实时显示缩略图预览\n支持批量上传排队" },
      { title: "2. 配置参数", desc: "选择匹配文档模板\n自定义/调整提取字段\n切换视觉直传/OCR模式\n勾选参与决议的模型" },
      { title: "3. 审核结果", desc: "查看字段级提取结果\n比对多模型置信度\n手动修正争议字段\n导出 JSON / 复制结果" },
    ];

    userSteps.forEach((s, i) => {
      const x = 0.6 + i * 3.1;
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 2.8, h: 2.8, fill: hex(C.cardBg), shadow: mkShadow() });
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 2.8, h: 0.06, fill: [C.blue, C.sky, C.green][i] });

      slide.addText(s.title, {
        x: x + 0.2, y: 1.55, w: 2.4, h: 0.4,
        fontSize: 15, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, margin: 0,
      });
      slide.addText(s.desc, {
        x: x + 0.2, y: 2.1, w: 2.4, h: 1.8,
        fontSize: 11, fontFace: "Microsoft YaHei", color: C.muted, valign: "top", margin: 0,
      });

      if (i < userSteps.length - 1) {
        slide.addImage({ data: icons.arrow, x: x + 2.8 + 0.1, y: 2.2, w: 0.3, h: 0.3 });
      }
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 12: 页面流程
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.offWhite };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("页面流程", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });
    slide.addText("用户操作路径与页面跳转", {
      x: 0.6, y: 0.85, w: 5, h: 0.35,
      fontSize: 13, fontFace: "Microsoft YaHei", color: C.muted, margin: 0,
    });

    // Page flow diagram
    const pages = [
      { name: "首页", icon: "layers", desc: "上传区\n模板选择\n开始提取" },
      { name: "提取中", icon: "cogs", desc: "进度指示\n模型状态\n取消操作" },
      { name: "结果页", icon: "check", desc: "字段列表\n置信度\n导出操作" },
      { name: "模板管理", icon: "db", desc: "模板列表\n编辑表单\n字段配置" },
    ];

    pages.forEach((p, i) => {
      const x = 0.4 + i * 2.45;
      const cy = 1.6;

      // Page card
      slide.addShape(pres.shapes.RECTANGLE, { x, y: cy, w: 2.0, h: 2.2, fill: hex(C.cardBg), shadow: mkShadow() });
      slide.addShape(pres.shapes.RECTANGLE, { x, y: cy, w: 2.0, h: 0.5, fill: hex(C.navy) });
      slide.addImage({ data: icons[p.icon], x: x + 0.15, y: cy + 0.08, w: 0.32, h: 0.32 });
      slide.addText(p.name, { x: x + 0.5, y: cy, w: 1.3, h: 0.5, fontSize: 12, fontFace: "Microsoft YaHei", color: C.white, bold: true, valign: "middle", margin: 0 });
      slide.addText(p.desc, { x: x + 0.15, y: cy + 0.7, w: 1.7, h: 1.3, fontSize: 10, fontFace: "Microsoft YaHei", color: C.darkText, valign: "top", margin: 0 });

      // Arrow between pages
      if (i < pages.length - 1) {
        slide.addImage({ data: icons.arrow, x: x + 2.05, y: cy + 0.15, w: 0.3, h: 0.3 });
      }
    });

    // Divider and notes
    slide.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 4.1, w: 8.8, h: 1.0, fill: hex(C.skyLight), shadow: mkShadow() });
    slide.addText("页面跳转逻辑", { x: 0.9, y: 4.2, w: 3, h: 0.3, fontSize: 12, fontFace: "Microsoft YaHei", color: C.navy, bold: true, margin: 0 });
    slide.addText("首页 → 提取中（自动跳转）→ 结果页（提取完成后跳转）\n首页 → 模板管理（用户主动导航）→ 首页（选择模板后返回）", {
      x: 0.9, y: 4.5, w: 8, h: 0.5, fontSize: 10, fontFace: "Microsoft YaHei", color: C.darkText, margin: 0,
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 13: 低保真原型 (Wireframes)
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("低保真原型", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });
    slide.addText("核心页面线框图示意", {
      x: 0.6, y: 0.85, w: 5, h: 0.35,
      fontSize: 13, fontFace: "Microsoft YaHei", color: C.muted, margin: 0,
    });

    // Helper: draw a mobile-frame mockup
    function drawWireframe(slide, x, y, w, h, title, drawContent) {
      // Device frame
      slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: hex(C.lightGray), shadow: mkShadow(), rectRadius: 0.1 });
      // Screen inner
      slide.addShape(pres.shapes.RECTANGLE, { x: x + 0.1, y: y + 0.1, w: w - 0.2, h: h - 0.2, fill: hex(C.white) });
      // Title bar
      slide.addShape(pres.shapes.RECTANGLE, { x: x + 0.1, y: y + 0.1, w: w - 0.2, h: 0.3, fill: hex(C.navy) });
      slide.addText(title, { x: x + 0.15, y: y + 0.1, w: w - 0.3, h: 0.3, fontSize: 8, color: C.white, bold: true, valign: "middle", margin: 0 });
      drawContent(slide, x, y, w, h);
    }

    // Screen 1: Upload page
    drawWireframe(slide, 0.5, 1.4, 4.2, 3.6, "AI 文档提取", (slide, x, y, w, h) => {
      // Upload zone
      const ux = x + 0.3, uy = y + 0.55, uw = w - 0.6, uh = 1.2;
      slide.addShape(pres.shapes.RECTANGLE, { x: ux, y: uy, w: uw, h: uh, fill: hex(C.skyLight) });
      slide.addShape(pres.shapes.RECTANGLE, { x: ux, y: uy, w: uw, h: uh, line: { color: C.blue, dashType: "dash", width: 1.5 }, fill: null });
      slide.addText("点击或拖拽上传", { x: ux, y: uy + 0.2, w: uw, h: 0.35, fontSize: 11, color: C.blue, bold: true, align: "center", valign: "middle", margin: 0 });
      slide.addText("JPG / PNG / PDF  ≤ 20MB", { x: ux, y: uy + 0.6, w: uw, h: 0.3, fontSize: 8, color: C.muted, align: "center", valign: "middle", margin: 0 });

      // Template chips
      const tags = ["身份证", "合同", "发票", "自定义"];
      tags.forEach((t, i) => {
        const tx = x + 0.25 + i * 0.95;
        slide.addShape(pres.shapes.RECTANGLE, { x: tx, y: uy + 1.45, w: 0.8, h: 0.3, fill: hex(C.offWhite) });
        slide.addText(t, { x: tx, y: uy + 1.45, w: 0.8, h: 0.3, fontSize: 8, color: C.darkText, align: "center", valign: "middle", margin: 0 });
      });

      // Button
      const btw = 1.6;
      slide.addShape(pres.shapes.RECTANGLE, { x: x + (w - btw) / 2, y: uy + 2.0, w: btw, h: 0.4, fill: hex(C.blue) });
      slide.addText("开始提取", { x: x + (w - btw) / 2, y: uy + 2.0, w: btw, h: 0.4, fontSize: 10, color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });
    });

    // Screen 2: Results page
    drawWireframe(slide, 5.3, 1.4, 4.2, 3.6, "提取结果", (slide, x, y, w, h) => {
      // Table header
      const tbx = x + 0.2, tby = y + 0.55;
      const colWs = [1.0, 1.6, 1.0];
      ["字段", "值", "置信度"].forEach((hdr, ci) => {
        const cx = tbx + (ci === 0 ? 0 : colWs[0] + (ci === 1 ? 0 : colWs[1]));
        slide.addShape(pres.shapes.RECTANGLE, { x: tbx + (ci === 0 ? 0 : colWs.slice(0, ci).reduce((a, b) => a + b, 0)), y: tby, w: colWs[ci], h: 0.3, fill: hex(C.lightGray) });
        slide.addText(hdr, { x: tbx + (ci === 0 ? 0 : colWs.slice(0, ci).reduce((a, b) => a + b, 0)), y: tby, w: colWs[ci], h: 0.3, fontSize: 8, color: C.darkText, bold: true, align: "center", valign: "middle", margin: 0 });
      });

      // Table rows
      const rows = [
        { field: "姓名", val: "张 三", conf: 0.95 },
        { field: "证件号", val: "11010119******1234", conf: 0.78 },
        { field: "地址", val: "北京市海淀区...", conf: 0.88 },
        { field: "有效期", val: "2020.01-2040.01", conf: 0.92 },
      ];
      rows.forEach((r, ri) => {
        const ry = tby + 0.3 + ri * 0.42;
        slide.addText(r.field, { x: tbx, y: ry, w: colWs[0], h: 0.42, fontSize: 8, color: C.darkText, align: "center", valign: "middle", margin: 0 });
        slide.addText(r.val, { x: tbx + colWs[0], y: ry, w: colWs[1], h: 0.42, fontSize: 8, color: C.darkText, valign: "middle", margin: 0 });
        // Confidence bar
        const barW = colWs[2] - 0.4;
        slide.addShape(pres.shapes.RECTANGLE, { x: tbx + colWs[0] + colWs[1] + 0.1, y: ry + 0.12, w: barW, h: 0.16, fill: hex(C.lightGray) });
        slide.addShape(pres.shapes.RECTANGLE, { x: tbx + colWs[0] + colWs[1] + 0.1, y: ry + 0.12, w: barW * r.conf, h: 0.16, fill: hex(r.conf >= 0.9 ? C.green : C.amber) });
        slide.addText(`${Math.round(r.conf * 100)}%`, { x: tbx + colWs[0] + colWs[1] + 0.1, y: ry + 0.12, w: barW, h: 0.16, fontSize: 7, color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });
      });

      // Bottom buttons
      const btnY = tby + 0.3 + 4 * 0.42 + 0.15;
      slide.addShape(pres.shapes.RECTANGLE, { x: tbx, y: btnY, w: 1.2, h: 0.3, fill: hex(C.blue) });
      slide.addText("导出 JSON", { x: tbx, y: btnY, w: 1.2, h: 0.3, fontSize: 8, color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });
      slide.addShape(pres.shapes.RECTANGLE, { x: tbx + 1.35, y: btnY, w: 1.2, h: 0.3, fill: hex(C.offWhite) });
      slide.addText("重新提取", { x: tbx + 1.35, y: btnY, w: 1.2, h: 0.3, fontSize: 8, color: C.darkText, align: "center", valign: "middle", margin: 0 });
    });

    // Labels under wireframes
    slide.addText("📄 上传页面 — 文件拖拽 / 模板选择 / 启动提取", {
      x: 0.5, y: 5.15, w: 4.2, h: 0.3,
      fontSize: 9, fontFace: "Microsoft YaHei", color: C.muted, align: "center", margin: 0,
    });
    slide.addText("📋 结果页面 — 字段展示 / 置信度进度条 / 导出", {
      x: 5.3, y: 5.15, w: 4.2, h: 0.3,
      fontSize: 9, fontFace: "Microsoft YaHei", color: C.muted, align: "center", margin: 0,
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 14: 高保真原型
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.offWhite };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("高保真原型", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });
    slide.addText("基于 Vue 3 + Element Plus 组件库的高保真设计", {
      x: 0.6, y: 0.85, w: 6, h: 0.35,
      fontSize: 13, fontFace: "Microsoft YaHei", color: C.muted, margin: 0,
    });

    // Three card rows showing key screens
    const mockups = [
      {
        title: "首页工作台",
        elements: [
          "顶部：Logo + 导航（提取 / 模板管理）",
          "中部：大尺寸文件拖拽上传区（带格式限制提示）",
          "下方：模板快速选择卡片（身份证/合同/发票/自定义）",
          "底部：蓝色主按钮「开始提取」",
        ],
      },
      {
        title: "配置与提取页",
        elements: [
          "左侧：文件缩略图预览 + 预处理开关（纠偏/增强）",
          "右侧：模板字段映射列表（字段名 → 提取值）",
          "底部：模式切换（视觉/OCR）+ 模型勾选面板",
          "多模型并行时的实时进度指示器",
        ],
      },
      {
        title: "结果展示页",
        elements: [
          "字段级结果列表：字段名 | 提取值 | 置信度进度条 | 来源模型",
          "三色置信度标注：绿(≥0.9) / 黄(0.6-0.9) / 红(<0.6)",
          "字段编辑：人工修正低置信度字段",
          "导出工具栏：复制 / JSON下载 / 打印",
        ],
      },
    ];

    mockups.forEach((m, i) => {
      const x = 0.6 + i * 3.1;
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 2.8, h: 3.0, fill: hex(C.cardBg), shadow: mkShadow() });
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 2.8, h: 0.45, fill: hex(C.navy) });
      slide.addText(m.title, { x, y: 1.3, w: 2.8, h: 0.45, fontSize: 12, fontFace: "Microsoft YaHei", color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });

      const bulletText = m.elements.map((e, ei) => ({
        text: e,
        options: { bullet: true, breakLine: ei < m.elements.length - 1, fontSize: 9, fontFace: "Microsoft YaHei", color: C.darkText },
      }));
      slide.addText(bulletText, { x: x + 0.15, y: 1.95, w: 2.5, h: 2.1, valign: "top", margin: 0, paraSpaceAfter: 3 });
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 15: 交互说明
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("交互说明", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    const specs = [
      {
        title: "上传交互",
        items: ["支持点击打开文件对话框和拖拽上传两种方式", "拖拽时显示高亮区域反馈，松手后立即开始上传", "文件格式校验在前端完成（JPG/PNG/PDF，≤20MB）", "上传过程中显示进度条，支持取消"],
      },
      {
        title: "配置交互",
        items: ["模板选择使用卡片式布局，已选模板高亮边框", "自定义字段支持动态添加/删除，实时预览", "模式切换为即时生效，切换后模型列表联动更新", "模型勾选下限为1个，上限为3个"],
      },
      {
        title: "结果交互",
        items: ["字段列表支持按置信度排序和高低筛选", "低置信度字段背景微黄色提示，点击可编辑", "鼠标悬停字段显示来源模型和相似度详情", "导出支持 JSON 下载和剪贴板复制"],
      },
    ];

    specs.forEach((s, i) => {
      const x = 0.6 + i * 3.15;
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.2, w: 2.85, h: 3.0, fill: hex(C.cardBg), shadow: mkShadow() });
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.2, w: 0.06, h: 3.0, fill: [C.blue, C.sky, C.green][i] });

      slide.addText(s.title, { x: x + 0.2, y: 1.35, w: 2.45, h: 0.35, fontSize: 14, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, margin: 0 });

      const bulletText = s.items.map((item, ii) => ({
        text: item,
        options: { bullet: true, breakLine: ii < s.items.length - 1, fontSize: 9, fontFace: "Microsoft YaHei", color: C.muted },
      }));
      slide.addText(bulletText, { x: x + 0.2, y: 1.85, w: 2.45, h: 2.1, valign: "top", margin: 0, paraSpaceAfter: 4 });
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 16: 视觉概念稿
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("视觉概念稿", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    // Design concept cards
    const concepts = [
      {
        icon: "gem", title: "设计理念",
        desc: "专业 · 清晰 · 高效",
        details: "以企业级工具为设计目标，强调信息层级清晰、操作路径最短。避免过度装饰，用克制的色彩和留白传递专业感。",
      },
      {
        icon: "paint", title: "色彩体系",
        desc: "品牌蓝色为主，语义色为辅",
        details: "主色 #3B82F6（品牌蓝）用于主按钮、链接和重点信息。绿色 #10B981 表示成功/已确认，琥珀色 #F59E0B 表示警告，红色 #EF4444 表示危险/删除。",
      },
      {
        icon: "thLarge", title: "组件风格",
        desc: "圆角 + 阴影 + 卡片化",
        details: "卡片采用 8px 圆角和柔和阴影，营造层次感。输入框和按钮统一使用 6px 圆角。表格使用斑马纹和 1px 细边框。",
      },
    ];

    concepts.forEach((c, i) => {
      const x = 0.6 + i * 3.15;
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.2, w: 2.85, h: 3.6, fill: hex(C.offWhite), shadow: mkShadow() });
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.2, w: 2.85, h: 0.06, fill: [C.blue, C.green, C.amber][i] });

      slide.addImage({ data: icons[c.icon], x: x + 1.0, y: 1.45, w: 0.55, h: 0.55 });
      slide.addText(c.title, { x: x + 0.2, y: 2.15, w: 2.45, h: 0.35, fontSize: 14, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, align: "center", margin: 0 });
      slide.addText(c.desc, { x: x + 0.2, y: 2.5, w: 2.45, h: 0.35, fontSize: 11, fontFace: "Microsoft YaHei", color: C.blue, bold: true, align: "center", margin: 0 });
      slide.addText(c.details, { x: x + 0.2, y: 2.95, w: 2.45, h: 1.5, fontSize: 9, fontFace: "Microsoft YaHei", color: C.muted, valign: "top", margin: 0 });
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 17: 视觉设计图
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.offWhite };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("视觉设计图", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    const principles = [
      { icon: "gem", title: "专业", desc: "现代扁平化设计\n克制的配色方案" },
      { icon: "checkCircle", title: "清晰", desc: "强调内容层次\n一致的组件语言" },
      { icon: "rocket", title: "高效", desc: "三步线性流程\n降低认知负担" },
    ];

    principles.forEach((p, i) => {
      const x = 0.6 + i * 2.9, y = 1.2;
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.2, w: 2.8, h: 1.8, fill: hex(C.cardBg), shadow: mkShadow() });
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.2, w: 0.06, h: 1.8, fill: [C.blue, C.green, C.amber][i] });
      slide.addImage({ data: icons[p.icon], x: x + 0.2, y: y + 0.25, w: 0.4, h: 0.4 });
      slide.addText(p.title, { x: x + 0.7, y: y + 0.2, w: 1.8, h: 0.5, fontSize: 14, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, valign: "middle", margin: 0 });
      slide.addText(p.desc, { x: x + 0.2, y: y + 0.8, w: 2.4, h: 0.8, fontSize: 10, fontFace: "Microsoft YaHei", color: C.muted, valign: "top", margin: 0 });
    });

    // Color system
    slide.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 3.3, w: 8.8, h: 1.8, fill: hex(C.cardBg), shadow: mkShadow() });
    slide.addText("色彩系统", { x: 0.9, y: 3.4, w: 3, h: 0.35, fontSize: 13, fontFace: "Microsoft YaHei", color: C.navy, bold: true, margin: 0 });

    const colorSwatches = [
      { hex: "3B82F6", label: "品牌主色" }, { hex: "10B981", label: "成功/已确认" },
      { hex: "F59E0B", label: "警告/需确认" }, { hex: "EF4444", label: "危险/删除" },
      { hex: "F8FAFC", label: "页面背景" }, { hex: "1E293B", label: "正文" },
    ];
    colorSwatches.forEach((c, i) => {
      const cx = 0.9 + i * 1.45;
      slide.addShape(pres.shapes.RECTANGLE, { x: cx, y: 3.95, w: 1.2, h: 0.5, fill: hex(c.hex) });
      slide.addText(c.hex, { x: cx, y: 4.0, w: 1.2, h: 0.4, fontSize: 8, color: ["F8FAFC", "1E293B"].includes(c.hex) ? C.darkText : C.white, align: "center", valign: "middle", margin: 0 });
      slide.addText(c.label, { x: cx, y: 4.55, w: 1.2, h: 0.3, fontSize: 8, fontFace: "Microsoft YaHei", color: C.muted, align: "center", margin: 0 });
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 18: 标注切图
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("标注切图规范", {
      x: 0.6, y: 0.3, w: 6, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    const specGroups = [
      {
        title: "尺寸标注",
        icon: "ruler",
        items: [
          "画布宽度：1440px（桌面端）",
          "内容区最大宽度：1200px，居中",
          "左侧边栏（可选）：280px",
          "卡片间距：24px / 16px / 8px",
        ],
      },
      {
        title: "文字规范",
        icon: "fileAlt",
        items: [
          "标题：22px/18px/16px Bold",
          "正文：14px Regular",
          "辅助文字：12px Regular",
          "行高：1.5倍（正文）/ 1.2倍（标题）",
        ],
      },
      {
        title: "组件规格",
        icon: "cogs",
        items: [
          "主按钮：h=40px, padding 16px-32px",
          "输入框：h=36px, 圆角 6px",
          "卡片：圆角 8px, 阴影 y=2 blur=8",
          "表格行高：44px, 斑马纹交替",
        ],
      },
      {
        title: "切图输出",
        icon: "layers",
        items: [
          "图标：SVG 格式，48x48 画布",
          "图片：@2x (2x Retina)",
          "切图命名：模块_组件_状态",
          "标注工具：Figma / Zeplin",
        ],
      },
    ];

    specGroups.forEach((g, i) => {
      const x = 0.6 + i * 2.35;
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.2, w: 2.1, h: 3.5, fill: hex(C.offWhite), shadow: mkShadow() });
      slide.addShape(pres.shapes.RECTANGLE, { x, y: 1.2, w: 2.1, h: 0.06, fill: [C.blue, C.sky, C.green, C.amber][i] });

      slide.addImage({ data: icons[g.icon], x: x + 0.75, y: 1.45, w: 0.4, h: 0.4 });
      slide.addText(g.title, { x: x + 0.1, y: 2.0, w: 1.9, h: 0.35, fontSize: 13, fontFace: "Microsoft YaHei", color: C.darkText, bold: true, align: "center", margin: 0 });

      const bulletText = g.items.map((item, ii) => ({
        text: item,
        options: { bullet: true, breakLine: ii < g.items.length - 1, fontSize: 9, fontFace: "Microsoft YaHei", color: C.muted },
      }));
      slide.addText(bulletText, { x: x + 0.1, y: 2.5, w: 1.9, h: 1.8, valign: "top", margin: 0, paraSpaceAfter: 3 });
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 19: 总结与展望
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });

    slide.addText("总结与展望", {
      x: 0.6, y: 0.3, w: 5, h: 0.6,
      fontSize: 26, fontFace: "Arial Black", color: C.navy, bold: true, margin: 0,
    });

    slide.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 1.2, w: 8.8, h: 2.0, fill: hex(C.skyLight), shadow: mkShadow() });
    slide.addText("已完成成果", { x: 0.9, y: 1.35, w: 3, h: 0.35, fontSize: 14, fontFace: "Microsoft YaHei", color: C.navy, bold: true, margin: 0 });
    slide.addText([
      { text: "基于 Vue 3 + FastAPI + SQLite + PaddleOCR 的完整原型系统", options: { bullet: true, breakLine: true, fontSize: 11, fontFace: "Microsoft YaHei", color: C.darkText } },
      { text: "文件上传 / 图像预处理 / 字段模板 CRUD / 双模式识别", options: { bullet: true, breakLine: true, fontSize: 11, fontFace: "Microsoft YaHei", color: C.darkText } },
      { text: "多模型并行调用与字段级共识决议", options: { bullet: true, breakLine: true, fontSize: 11, fontFace: "Microsoft YaHei", color: C.darkText } },
      { text: "结构化结果展示 + JSON 导出", options: { bullet: true, fontSize: 11, fontFace: "Microsoft YaHei", color: C.darkText } },
    ], { x: 0.9, y: 1.8, w: 8.2, h: 1.2, valign: "top", margin: 0, paraSpaceAfter: 2 });

    slide.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 3.4, w: 8.8, h: 1.7, fill: hex(C.navy), shadow: mkShadowHeavy() });
    slide.addText("未来方向", { x: 0.9, y: 3.55, w: 3, h: 0.35, fontSize: 14, fontFace: "Microsoft YaHei", color: C.white, bold: true, margin: 0 });

    const futures = [
      { title: "RAG增强", desc: "历史提取记录构建知识向量库" },
      { title: "垂域微调", desc: "LoRA参数高效微调适配垂域" },
      { title: "多智能体协同", desc: "多Agent协作，全流程自动化" },
    ];
    futures.forEach((f, i) => {
      const fx = 0.9 + i * 2.8;
      slide.addShape(pres.shapes.OVAL, { x: fx, y: 4.1, w: 0.3, h: 0.3, fill: hex(C.sky) });
      slide.addText(String(i + 1), { x: fx, y: 4.1, w: 0.3, h: 0.3, fontSize: 10, color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });
      slide.addText(f.title, { x: fx + 0.4, y: 4.05, w: 1.3, h: 0.4, fontSize: 12, fontFace: "Microsoft YaHei", color: C.white, bold: true, valign: "middle", margin: 0 });
      slide.addText(f.desc, { x: fx + 0.4, y: 4.45, w: 2.2, h: 0.4, fontSize: 10, fontFace: "Microsoft YaHei", color: C.gray, margin: 0 });
    });
  }

  // ══════════════════════════════════════════
  // SLIDE 20: Thank You
  // ══════════════════════════════════════════
  {
    const slide = pres.addSlide();
    slide.background = { color: C.navy };
    slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: hex(C.blue) });
    slide.addImage({ data: icons.rocketW, x: 4.5, y: 1.2, w: 1.0, h: 1.0 });
    slide.addText("谢谢！", { x: 1, y: 2.5, w: 8, h: 1.0, fontSize: 44, fontFace: "Arial Black", color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });
    slide.addText("AI 文档信息智能提取智能体", { x: 1, y: 3.5, w: 8, h: 0.5, fontSize: 16, fontFace: "Microsoft YaHei", color: C.gray, align: "center", valign: "middle", margin: 0 });
    slide.addShape(pres.shapes.RECTANGLE, { x: 3.5, y: 4.3, w: 3, h: 0.04, fill: hex(C.blue) });
  }

  // ── Write ──
  await pres.writeFile({ fileName: "d:\\code\\personal\\ai\\file-keyword-extract\\docs\\产品设计论文汇报.pptx" });
  console.log("PPT generated successfully! (20 slides, hierarchical TOC + wireframes)");
}

main().catch(console.error);
