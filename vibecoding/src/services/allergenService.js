/**
 * 过敏原检测与提示服务
 */

// 常见过敏原分类
export const ALLERGEN_CATEGORIES = {
  NUTS: {
    id: "nuts",
    name: "坚果",
    icon: "🥜",
    color: "#f59e0b",
    keywords: [
      "花生",
      "核桃",
      "杏仁",
      "腰果",
      "开心果",
      "榛子",
      "松子",
      "芝麻",
    ],
  },
  SEAFOOD: {
    id: "seafood",
    name: "海鲜",
    icon: "🦐",
    color: "#ef4444",
    keywords: [
      "虾",
      "蟹",
      "贝",
      "鱼",
      "鱿鱼",
      "墨鱼",
      "海参",
      "鲍鱼",
      "龙虾",
      "蛤蜊",
      "扇贝",
    ],
  },
  DAIRY: {
    id: "dairy",
    name: "乳制品",
    icon: "🥛",
    color: "#3b82f6",
    keywords: ["牛奶", "奶酪", "黄油", "奶油", "酸奶", "芝士", "奶粉", "乳"],
  },
  GLUTEN: {
    id: "gluten",
    name: "麸质",
    icon: "🌾",
    color: "#eab308",
    keywords: [
      "小麦",
      "面粉",
      "面包",
      "面条",
      "馒头",
      "饺子皮",
      "馄饨皮",
      "面筋",
      "燕麦",
    ],
  },
  EGGS: {
    id: "eggs",
    name: "蛋类",
    icon: "🥚",
    color: "#f97316",
    keywords: ["鸡蛋", "鸭蛋", "鹅蛋", "鹌鹑蛋", "蛋"],
  },
  SOY: {
    id: "soy",
    name: "大豆",
    icon: "🫘",
    color: "#84cc16",
    keywords: ["大豆", "黄豆", "豆腐", "豆浆", "腐竹", "豆皮", "毛豆", "酱油"],
  },
  SHELLFISH: {
    id: "shellfish",
    name: "甲壳类",
    icon: "🦀",
    color: "#dc2626",
    keywords: ["虾", "蟹", "龙虾", "小龙虾"],
  },
};

// 用户过敏原档案存储键
const ALLERGEN_PROFILE_KEY = "fridge-chef-allergen-profile";

/**
 * 检测菜谱中的过敏原
 */
export function detectAllergens(recipe, userAllergens = []) {
  const detected = [];
  const ingredients = recipe.ingredients || [];

  for (const allergenId of userAllergens) {
    const category = Object.values(ALLERGEN_CATEGORIES).find(
      (c) => c.id === allergenId,
    );
    if (!category) continue;

    const foundIngredients = [];
    for (const ing of ingredients) {
      if (category.keywords.some((keyword) => ing.name.includes(keyword))) {
        foundIngredients.push(ing.name);
      }
    }

    if (foundIngredients.length > 0) {
      detected.push({
        ...category,
        foundIngredients,
        severity: foundIngredients.length > 2 ? "high" : "medium",
      });
    }
  }

  return detected;
}

/**
 * 获取所有可能的过敏原列表
 */
export function getAllAllergenOptions() {
  return Object.values(ALLERGEN_CATEGORIES).map((cat) => ({
    id: cat.id,
    name: cat.name,
    icon: cat.icon,
    color: cat.color,
  }));
}

/**
 * 从本地存储获取用户过敏原档案
 */
export function getUserAllergenProfile() {
  try {
    const stored = localStorage.getItem(ALLERGEN_PROFILE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("读取过敏原档案失败:", e);
    return [];
  }
}

/**
 * 保存用户过敏原档案
 */
export function saveUserAllergenProfile(allergenIds) {
  try {
    localStorage.setItem(ALLERGEN_PROFILE_KEY, JSON.stringify(allergenIds));
    return true;
  } catch (e) {
    console.error("保存过敏原档案失败:", e);
    return false;
  }
}

/**
 * 检查菜谱是否安全（无用户过敏原）
 */
export function isRecipeSafe(recipe, userAllergens = []) {
  const detected = detectAllergens(recipe, userAllergens);
  return detected.length === 0;
}

/**
 * 获取过敏原风险提示等级
 */
export function getAllergenRiskLevel(recipe, userAllergens = []) {
  const detected = detectAllergens(recipe, userAllergens);

  if (detected.length === 0)
    return { level: "safe", label: "安全", color: "#22c55e" };
  if (detected.some((d) => d.severity === "high"))
    return { level: "high", label: "高风险", color: "#ef4444" };
  return { level: "medium", label: "中风险", color: "#f59e0b" };
}

/**
 * 生成过敏原替代建议
 */
export function generateAllergenAlternatives(recipe, detectedAllergens) {
  const alternatives = [];

  for (const allergen of detectedAllergens) {
    const suggestions = getAlternativeSuggestions(allergen.id);
    alternatives.push({
      allergen: allergen.name,
      ingredients: allergen.foundIngredients,
      suggestions,
    });
  }

  return alternatives;
}

/**
 * 获取特定过敏原的替代建议
 */
function getAlternativeSuggestions(allergenId) {
  const suggestions = {
    nuts: ["葵花籽", "南瓜籽", "椰子片"],
    seafood: ["鸡肉", "豆腐", "杏鲍菇"],
    dairy: ["椰奶", "燕麦奶", "豆浆"],
    gluten: ["米粉", "玉米粉", "荞麦面"],
    eggs: ["豆腐", "香蕉（烘焙用）", "亚麻籽粉"],
    soy: ["椰子酱油", "味噌（无大豆）", "海盐"],
    shellfish: ["鱼肉", "鸡肉", "豆腐"],
  };

  return suggestions[allergenId] || [];
}

/**
 * 生成过敏原警告文本
 */
export function generateAllergenWarning(detectedAllergens) {
  if (detectedAllergens.length === 0) return null;

  const allergenNames = detectedAllergens.map((a) => a.name).join("、");
  const ingredientList = detectedAllergens.flatMap((a) => a.foundIngredients);

  return {
    title: `⚠️ 含有${allergenNames}`,
    message: `此菜谱包含您过敏的食材：${ingredientList.join("、")}`,
    severity: detectedAllergens.some((a) => a.severity === "high")
      ? "high"
      : "medium",
  };
}

/**
 * 批量检查多个菜谱的过敏原
 */
export function batchCheckAllergens(recipes, userAllergens = []) {
  const results = {};

  for (const recipe of recipes) {
    const detected = detectAllergens(recipe, userAllergens);
    results[recipe.id] = {
      isSafe: detected.length === 0,
      detected,
      riskLevel: getAllergenRiskLevel(recipe, userAllergens),
      warning: generateAllergenWarning(detected),
    };
  }

  return results;
}
