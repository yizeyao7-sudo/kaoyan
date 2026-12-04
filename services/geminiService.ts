import { GoogleGenAI, Type, Schema } from "@google/genai";
import { EvaluationResult, StrictnessLevel } from "../types";

export interface ModelOption {
  id: string;
  label: string;
  description: string;
  badge: string;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: "gemini-4-hydrogen",
    label: "Gemini 4 Hydrogen",
    description: "推荐默认模型 · 视觉识别精准且响应迅速，支持常规 API Key",
    badge: "默认推荐",
  },
  {
    id: "gemini-4-neon",
    label: "Gemini 4 Neon",
    description: "深度推理模型 · 适合复杂交互逻辑与精细构图分析（需付费配额 Key）",
    badge: "高精度",
  },
  {
    id: "gemini-3.1-flash-lite",
    label: "Gemini 3.1 Flash-Lite",
    description: "轻量高速模型 · 适合快速练习初评与高频批量批改",
    badge: "极速",
  },
];

export interface AnalyzeOptions {
  topic?: string;
  notes?: string;
  model?: string;
  strictness?: StrictnessLevel;
}

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    topic: {
      type: Type.STRING,
      description:
        "The exam topic. If user provided one, return it. If not, return the best guessed title.",
    },
    tier: {
      type: Type.STRING,
      description:
        "The grading tier in Chinese, e.g. 第一档：卓越 / 第二档：优秀 / 第三档：良好 / 第四档：基本合格 / 第五档：不及格",
    },
    scores: {
      type: Type.OBJECT,
      properties: {
        visualEffects: {
          type: Type.NUMBER,
          description:
            "Score out of 100 for Visual Effects (Color, Subject Shaping) - 30% weight",
        },
        creativity: {
          type: Type.NUMBER,
          description:
            "Score out of 100 for Relevance & Creativity - 30% weight",
        },
        infoExpression: {
          type: Type.NUMBER,
          description:
            "Score out of 100 for Information Expression Hierarchy - 20% weight",
        },
        composition: {
          type: Type.NUMBER,
          description:
            "Score out of 100 for Composition & Layout - 20% weight",
        },
        total: {
          type: Type.NUMBER,
          description:
            "Final Score out of 150 points. Calculated as: (visualEffects*0.3 + creativity*0.3 + infoExpression*0.2 + composition*0.2) * 1.5. Round to nearest integer.",
        },
      },
      required: [
        "visualEffects",
        "creativity",
        "infoExpression",
        "composition",
        "total",
      ],
    },
    analysis: {
      type: Type.OBJECT,
      properties: {
        visualEffectsComment: {
          type: Type.STRING,
          description:
            "Analysis of Color, Atmosphere, and Subject Shaping (Volume, Details)",
        },
        creativityComment: {
          type: Type.STRING,
          description:
            "Analysis of Relevance to Topic (切题度) and Conceptual Creativity",
        },
        infoExpressionComment: {
          type: Type.STRING,
          description:
            "Analysis of Information Hierarchy, readability, and narrative flow",
        },
        compositionComment: {
          type: Type.STRING,
          description: "Analysis of Layout, Structure, and Visual Guidance",
        },
      },
      required: [
        "visualEffectsComment",
        "creativityComment",
        "infoExpressionComment",
        "compositionComment",
      ],
    },
    summary: {
      type: Type.STRING,
      description:
        "Comprehensive review. MUST include: 1. The Tier (e.g. 第四档：基本合格). 2. A detailed description of the DRAWING CONTENT (what objects/scenes are depicted). 3. An explanation of the INTERACTIVE LOGIC (how the system/game/app concept works). 4. Final verdict.",
    },
    suggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3-5 specific improvement suggestions",
    },
    comparison: {
      type: Type.STRING,
      description: "Comparison against top-tier academy entrance exam works",
    },
  },
  required: [
    "topic",
    "tier",
    "scores",
    "analysis",
    "summary",
    "suggestions",
    "comparison",
  ],
};

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (match) {
    return {
      mimeType: match[1] || "image/jpeg",
      data: match[2],
    };
  }
  return {
    mimeType: "image/jpeg",
    data: dataUrl.split(",")[1] || dataUrl,
  };
}

function clampScore(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function deriveTierFromTotal(total: number): string {
  if (total >= 138) return "第一档：卓越";
  if (total >= 126) return "第二档：优秀";
  if (total >= 114) return "第三档：良好";
  if (total >= 102) return "第四档：基本合格";
  return "第五档：待提升（不及格）";
}

export function formatGeminiError(error: unknown): string {
  const raw =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const lower = raw.toLowerCase();

  if (lower.includes("missing_api_key")) {
    return "尚未配置 Gemini API Key，请先点击右上角「配置 API Key」输入您自己的密钥。";
  }
  if (
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("400")
  ) {
    return "API Key 无效或格式不正确，请核对您的 Gemini API Key 后重试。";
  }
  if (lower.includes("permission_denied") || lower.includes("403")) {
    return "API Key 权限不足或所在地区暂不支持该调用，请检查密钥权限设置。";
  }
  if (lower.includes("not_found") || lower.includes("404")) {
    return "当前选择的模型不可用，请在 API 设置中切换为 Gemini 4 Hydrogen 或其他可用模型。";
  }
  if (lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return "当前 API Key 配额已用尽或触发速率限制，请稍候重试，或切换为轻量模型 / 检查账单配额。";
  }
  if (lower.includes("failed to fetch") || lower.includes("network")) {
    return "网络连接失败，请确认当前网络可以正常访问 Google Gemini API（generativelanguage.googleapis.com）。";
  }
  return raw ? `评测请求失败：${raw}` : "AI 分析服务暂时不可用，请检查网络或 API Key 设置。";
}

export async function testApiKey(
  apiKey: string,
  model: string = "gemini-4-hydrogen"
): Promise<{ ok: boolean; message: string }> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    return { ok: false, message: "请输入有效的 Gemini API Key" };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: trimmedKey });
    const response = await ai.models.generateContent({
      model: model.trim() || "gemini-4-hydrogen",
      contents: "Reply with OK.",
    });

    if (response.text) {
      return { ok: true, message: "连接验证成功，密钥可正常调用该模型。" };
    }
    return { ok: false, message: "已收到响应但内容为空，请确认模型配置。" };
  } catch (error) {
    return { ok: false, message: formatGeminiError(error) };
  }
}

export const analyzeImage = async (
  base64Image: string,
  apiKey: string,
  options: AnalyzeOptions = {}
): Promise<EvaluationResult> => {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error("MISSING_API_KEY");
  }

  const model = options.model?.trim() || "gemini-4-hydrogen";
  const ai = new GoogleGenAI({ apiKey: trimmedKey });

  const topicInstruction = options.topic?.trim()
    ? `The student has stated the exam topic is: "${options.topic.trim()}". STRICTLY evaluate the artwork's RELEVANCE to this topic. If it does not match "${options.topic.trim()}", the 'creativity' score must be penalized.`
    : `No topic was provided. You must infer the most fitting exam topic from the image content.`;

  const notesInstruction = options.notes?.trim()
    ? `Additional student context or design intent note: "${options.notes.trim()}". Consider whether the visual execution successfully conveys this intended concept.`
    : "";

  const strictness: StrictnessLevel = options.strictness || "strict";

  const strictnessInstruction =
    strictness === "ultra"
      ? `**ULTRA-STRICT ELIMINATION MODE ACTIVE:**
         - Act as the toughest admissions jury member during final Tsinghua portfolio elimination.
         - Baseline starting score for every dimension is 58/100. You may only add points when concrete, indisputable craftsmanship and originality are visible.
         - Ordinary complete student practice drawings must fall between 88 and 106 / 150.
         - Do NOT award any sub-score >= 82 unless the work exhibits genuine gallery/top-1% exam-winning originality AND near-flawless execution.
         - Any unfinished areas, muddy colors, cliché studio templates, weak interactive logic, or cluttered typography MUST trigger aggressive deductions (-8 to -20 points per dimension).`
      : `**STRICT TSINGHUA JURY CALIBRATION:**
         - In real Tsinghua Academy of Arts entrance exams, over 70% of student works score between 92 and 115 / 150. Do NOT give polite or inflated 80+ sub-scores by default.
         - Start evaluating each dimension from a 64/100 baseline and require concrete visual evidence in the image to justify higher marks.
         - Ordinary, safe, or formulaic practice drawings must land in Tier 4 (102–113 / 150) or Tier 5 (<= 101 / 150).`;

  const systemInstruction = `You are a famously rigorous senior professor on the Tsinghua Academy of Arts & Design (清华大学美术学院) Information Art & Design (信息艺术设计) admissions jury.
You never flatter students or inflate scores out of politeness. You diagnose visual weaknesses, conceptual clichés, missing interactive logic, and structural flaws bluntly and accurately in Simplified Chinese.`;

  const prompt = `
    Evaluate this hand-drawn artwork for the Tsinghua Academy of Arts & Design (清华美院) Information Art & Design entrance exam (信息艺术设计, 150-point scale).

    ${strictnessInstruction}

    **CALIBRATED 150-POINT TIERS & SUB-SCORE ANCHORS (0–100 per dimension):**
    - **Tier 5 · 待提升/不及格 (<= 101 pts | Sub-scores typically 40–67):**
      Incomplete/rough sketch, uncolored/monochrome when color is expected, off-topic, weak basic drawing/perspective, messy layout, or purely decorative illustration with no information/interaction logic.
    - **Tier 4 · 基本合格 (102–113 pts | Sub-scores typically 68–75):**
      Complete but ordinary. Follows the topic safely using common art-studio templates/clichés. Flat lighting or stiff character/object shaping. Weak or superficial interaction logic. Most average student works belong here.
    - **Tier 3 · 良好 (114–125 pts | Sub-scores typically 76–83):**
      Clearly relevant, solid drawing fundamentals, intentional composition/eye-guidance, readable information hierarchy, and a coherent interactive concept—yet still lacks breakthrough originality or master-level color polish.
    - **Tier 2 · 优秀 (126–137 pts | Sub-scores typically 84–91):**
      Top ~8% high-scoring exam work. Fresh conceptual angle, clever & playable/meaningful information interaction, confident brushwork/color harmony, strong focal contrast, high completion.
    - **Tier 1 · 卓越 (138–150 pts | Sub-scores >= 92):**
      Top 1% exemplar. Extraordinary conceptual depth, unforgettable visual impact, impeccable technique and layout hierarchy. Rarely awarded.

    **MANDATORY SCORE CAPS (MUST ENFORCE):**
    1. **Incomplete / Rough / Uncolored**: If the sheet is an unfinished draft, pencil-only rough sketch, or has large empty/unrendered areas -> cap \`visualEffects\` <= 64.
    2. **Missing Information Art Logic**: If it is just a regular illustration/scene/portrait with no clear interactive mechanism, UI/system flow, information hierarchy, or feedback loop -> cap \`infoExpression\` <= 65 and \`creativity\` <= 70.
    3. **Studio Cliché / Template Idea**: If it relies on overused exam tropes (generic floating screens, random gears/wires, stock cyberpunk glow, cliché brain/hourglass metaphors without fresh mechanics) -> cap \`creativity\` <= 73.
    4. **Weak Composition / Messy Labels**: If focal point is unclear, proportions/perspective wobble, or text/annotations crowd the drawing -> cap \`composition\` <= 70.
    5. **Off-Topic**: If it contradicts or ignores the stated exam topic -> cap \`creativity\` <= 52.

    **SCORING DIMENSIONS & WEIGHTS:**
    1. **Visual Effects (画面效果) - 30%**: Color harmony, tonal contrast, subject volume, light/shadow, finish level.
    2. **Relevance & Creativity (切题与创意) - 30%**: Strict topic fit, conceptual originality, clever interactive/system logic.
    3. **Information Expression Hierarchy (信息表达层次) - 20%**: Primary vs. secondary info, diagram/UI clarity, narrative readability.
    4. **Composition & Layout (构图与布局) - 20%**: Spatial balance, perspective, visual flow, integration of text/diagrams.

    **SUMMARY REQUIREMENTS (Simplified Chinese):**
    The 'summary' field MUST explicitly cover:
    1. 定档结论（与总分严格一致）
    2. 画面内容客观描述（实际画了什么主体、环境、文字/标注）
    3. 信息交互逻辑拆解（作品如何体现信息传达或互动机制，若缺失则直言指出）
    4. 主要扣分原因与考场竞争力判断

    **Context:**
    ${topicInstruction}
    ${notesInstruction}

    **Task:**
    Provide a strict, evidence-based critique in Simplified Chinese. Point out concrete flaws first before strengths, and keep scores strictly calibrated without inflation.
  `;

  const { mimeType, data } = parseDataUrl(base64Image);

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType, data } },
        { text: prompt },
      ],
    },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  if (!response.text) {
    throw new Error("EMPTY_RESPONSE");
  }

  const parsed = JSON.parse(response.text) as EvaluationResult;

  const visualEffects = clampScore(parsed.scores.visualEffects, 0, 100);
  const creativity = clampScore(parsed.scores.creativity, 0, 100);
  const infoExpression = clampScore(parsed.scores.infoExpression, 0, 100);
  const composition = clampScore(parsed.scores.composition, 0, 100);

  const calculatedTotal = Math.round(
    (visualEffects * 0.3 +
      creativity * 0.3 +
      infoExpression * 0.2 +
      composition * 0.2) *
      1.5
  );

  return {
    ...parsed,
    topic: parsed.topic || options.topic?.trim() || "未命名命题",
    tier: deriveTierFromTotal(calculatedTotal),
    scores: {
      visualEffects,
      creativity,
      infoExpression,
      composition,
      total: calculatedTotal,
    },
  };
};