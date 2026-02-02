/**
 * 营养分析服务
 * 调用阿里百炼云AI进行营养成分分析
 */

import OpenAI from "openai";

const client = new OpenAI({
  apiKey: import.meta.env.VITE_DASHSCOPE_API_KEY,
  baseURL: import.meta.env.VITE_AI_BASE_URL,
  dangerouslyAllowBrowser: true,
  timeout: 20000,
});

// 健身目标类型
export const FITNESS_GOALS = {
  MUSCLE_GAIN: "muscle_gain", // 增肌
  FAT_LOSS: "fat_loss", // 减脂
  BALANCED: "balanced", // 均衡
};

// 营养分析系统提示词
const NUTRITION_SYSTEM_PROMPT = `你是一位专业的营养师，擅长分析中式菜肴的营养成分。
请根据提供的菜谱信息，分析每道菜的营养数据。

分析要求：
1. 估算每份（1人份）的总热量（千卡）
2. 分析三大营养素：蛋白质(g)、碳水化合物(g)、脂肪(g)
3. 估算主要维生素含量：维生素A(μg)、维生素C(mg)、维生素E(mg)、B族维生素(mg)
4. 估算矿物质：钙(mg)、铁(mg)、锌(mg)
5. 根据健身目标给出适合度评分（0-100）和饮食建议

输出格式必须是JSON：
{
  "calories": 数值,
  "protein": 数值,
  "carbs": 数值,
  "fat": 数值,
  "fiber": 数值,
  "vitamins": {
    "a": 数值,
    "c": 数值,
    "e": 数值,
    "b1": 数值,
    "b2": 数值
  },
  "minerals": {
    "calcium": 数值,
    "iron": 数值,
    "zinc": 数值
  },
  "fitnessScores": {
    "muscle_gain": { "score": 0-100, "reason": "说明" },
    "fat_loss": { "score": 0-100, "reason": "说明" },
    "balanced": { "score": 0-100, "reason": "说明" }
  },
  "dietaryTags": ["标签1", "标签2"],
  "suggestions": ["建议1", "建议2"]
}`;

/**
 * 分析菜谱营养成分
 * @param {Object} recipe - 菜谱对象
 * @returns {Promise<Object>} 营养分析结果
 */
export async function analyzeNutrition(recipe) {
  const ingredientsText =
    recipe.ingredients
      ?.map((ing) => `${ing.name} ${ing.quantity}${ing.unit}`)
      .join("、") || "";

  const prompt = `请分析以下菜谱的营养成分：

菜名：${recipe.name}
菜系：${recipe.cuisine || "中式"}
主要食材：${ingredientsText}
烹饪方式：${recipe.cookingMethod || "炒制"}

请提供详细的营养分析数据。`;

  try {
    const response = await client.chat.completions.create({
      model: import.meta.env.VITE_AI_MODEL || "qwen3-max",
      messages: [
        { role: "system", content: NUTRITION_SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 1500,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("AI返回内容为空");
    }

    const nutritionData = JSON.parse(content);
    return validateNutritionData(nutritionData);
  } catch (error) {
    console.error("营养分析失败:", error);
    // 返回默认数据
    return getDefaultNutritionData();
  }
}

/**
 * 批量分析多个菜谱
 * @param {Array} recipes - 菜谱列表
 * @returns {Promise<Object>} 营养分析结果映射
 */
export async function analyzeNutritionBatch(recipes) {
  const results = {};

  // 串行处理避免请求过多
  for (const recipe of recipes) {
    try {
      results[recipe.id] = await analyzeNutrition(recipe);
      // 添加小延迟避免频率限制
      await delay(200);
    } catch (error) {
      console.error(`分析菜谱 ${recipe.id} 失败:`, error);
      results[recipe.id] = getDefaultNutritionData();
    }
  }

  return results;
}

/**
 * 验证营养数据
 */
function validateNutritionData(data) {
  return {
    calories: Math.max(0, Number(data.calories) || 0),
    protein: Math.max(0, Number(data.protein) || 0),
    carbs: Math.max(0, Number(data.carbs) || 0),
    fat: Math.max(0, Number(data.fat) || 0),
    fiber: Math.max(0, Number(data.fiber) || 0),
    vitamins: {
      a: Math.max(0, Number(data.vitamins?.a) || 0),
      c: Math.max(0, Number(data.vitamins?.c) || 0),
      e: Math.max(0, Number(data.vitamins?.e) || 0),
      b1: Math.max(0, Number(data.vitamins?.b1) || 0),
      b2: Math.max(0, Number(data.vitamins?.b2) || 0),
    },
    minerals: {
      calcium: Math.max(0, Number(data.minerals?.calcium) || 0),
      iron: Math.max(0, Number(data.minerals?.iron) || 0),
      zinc: Math.max(0, Number(data.minerals?.zinc) || 0),
    },
    fitnessScores: data.fitnessScores || {
      muscle_gain: { score: 50, reason: "数据待分析" },
      fat_loss: { score: 50, reason: "数据待分析" },
      balanced: { score: 50, reason: "数据待分析" },
    },
    dietaryTags: Array.isArray(data.dietaryTags) ? data.dietaryTags : [],
    suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
  };
}

/**
 * 获取默认营养数据
 */
function getDefaultNutritionData() {
  return {
    calories: 300,
    protein: 15,
    carbs: 30,
    fat: 12,
    fiber: 3,
    vitamins: { a: 100, c: 20, e: 2, b1: 0.5, b2: 0.5 },
    minerals: { calcium: 50, iron: 3, zinc: 2 },
    fitnessScores: {
      muscle_gain: { score: 50, reason: "蛋白质含量适中" },
      fat_loss: { score: 50, reason: "热量适中" },
      balanced: { score: 50, reason: "营养均衡" },
    },
    dietaryTags: ["营养均衡"],
    suggestions: ["建议搭配蔬菜食用"],
  };
}

/**
 * 根据健身目标获取推荐标签
 */
export function getFitnessRecommendations(nutritionData, fitnessGoal) {
  const score = nutritionData.fitnessScores?.[fitnessGoal]?.score || 50;
  const reason = nutritionData.fitnessScores?.[fitnessGoal]?.reason || "";

  const goalLabels = {
    [FITNESS_GOALS.MUSCLE_GAIN]: { label: "增肌推荐", color: "blue" },
    [FITNESS_GOALS.FAT_LOSS]: { label: "减脂友好", color: "green" },
    [FITNESS_GOALS.BALANCED]: { label: "均衡饮食", color: "amber" },
  };

  return {
    score,
    reason,
    ...goalLabels[fitnessGoal],
    isRecommended: score >= 70,
  };
}

/**
 * 计算营养占比
 */
export function calculateNutritionRatio(nutritionData) {
  const { protein = 0, carbs = 0, fat = 0 } = nutritionData;
  const total = protein * 4 + carbs * 4 + fat * 9; // 热量计算

  if (total === 0) return { protein: 25, carbs: 50, fat: 25 };

  return {
    protein: Math.round(((protein * 4) / total) * 100),
    carbs: Math.round(((carbs * 4) / total) * 100),
    fat: Math.round(((fat * 9) / total) * 100),
  };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
