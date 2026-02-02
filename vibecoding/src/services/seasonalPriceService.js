/**
 * 季节食材与价格服务
 * 提供当季食材数据库和本地市场价格数据
 */

// 季节食材数据库（中国地区）
const SEASONAL_DATABASE = {
  // 春季 (3-5月)
  spring: {
    vegetables: [
      "芦笋",
      "春笋",
      "菠菜",
      "韭菜",
      "芹菜",
      "豌豆",
      "蚕豆",
      "香椿",
    ],
    fruits: ["草莓", "樱桃", "枇杷", "桑葚", "菠萝"],
    seafood: ["带鱼", "黄鱼", "鲳鱼", "虾", "蛤蜊"],
    meats: ["鸡肉", "猪肉"],
  },
  // 夏季 (6-8月)
  summer: {
    vegetables: [
      "黄瓜",
      "西红柿",
      "茄子",
      "苦瓜",
      "丝瓜",
      "冬瓜",
      "豆角",
      "空心菜",
    ],
    fruits: ["西瓜", "桃子", "李子", "葡萄", "荔枝", "龙眼", "芒果"],
    seafood: ["小龙虾", "螃蟹", "扇贝", "生蚝", "鱿鱼"],
    meats: ["鸭肉", "兔肉"],
  },
  // 秋季 (9-11月)
  autumn: {
    vegetables: ["莲藕", "山药", "南瓜", "红薯", "芋头", "秋葵", "白萝卜"],
    fruits: ["苹果", "梨", "柿子", "石榴", "柚子", "猕猴桃", "枣"],
    seafood: ["大闸蟹", "鲈鱼", "鲅鱼", "海参", "鲍鱼"],
    meats: ["猪肉", "牛肉", "羊肉"],
  },
  // 冬季 (12-2月)
  winter: {
    vegetables: ["白菜", "萝卜", "土豆", "洋葱", "大葱", "大蒜", "冬笋"],
    fruits: ["橙子", "橘子", "甘蔗", "山楂", "冬枣"],
    seafood: ["带鱼", "黄鱼", "墨鱼", "海蛎"],
    meats: ["羊肉", "牛肉", "鸡肉"],
  },
};

// 模拟价格数据库（元/500g）
const PRICE_DATABASE = {
  // 蔬菜
  西红柿: {
    base: 3.5,
    seasonal: { spring: 4, summer: 2.5, autumn: 3, winter: 5 },
  },
  黄瓜: {
    base: 2.5,
    seasonal: { spring: 3, summer: 2, autumn: 2.5, winter: 4 },
  },
  土豆: {
    base: 2,
    seasonal: { spring: 2.5, summer: 2, autumn: 1.5, winter: 2 },
  },
  白菜: {
    base: 1.5,
    seasonal: { spring: 2, summer: 1.5, autumn: 1, winter: 1 },
  },
  菠菜: {
    base: 3,
    seasonal: { spring: 2.5, summer: 4, autumn: 3, winter: 2.5 },
  },
  韭菜: { base: 4, seasonal: { spring: 3, summer: 5, autumn: 4, winter: 6 } },
  茄子: { base: 3, seasonal: { spring: 4, summer: 2.5, autumn: 3, winter: 5 } },
  胡萝卜: {
    base: 2.5,
    seasonal: { spring: 2.5, summer: 2.5, autumn: 2, winter: 2.5 },
  },
  洋葱: { base: 2, seasonal: { spring: 2, summer: 2, autumn: 1.5, winter: 2 } },
  大蒜: { base: 5, seasonal: { spring: 6, summer: 5, autumn: 4, winter: 6 } },

  // 肉类
  猪肉: {
    base: 15,
    seasonal: { spring: 15, summer: 16, autumn: 14, winter: 15 },
  },
  牛肉: {
    base: 35,
    seasonal: { spring: 35, summer: 36, autumn: 34, winter: 35 },
  },
  鸡肉: {
    base: 12,
    seasonal: { spring: 12, summer: 11, autumn: 12, winter: 13 },
  },
  羊肉: {
    base: 40,
    seasonal: { spring: 38, summer: 42, autumn: 40, winter: 45 },
  },

  // 海鲜
  虾: {
    base: 25,
    seasonal: { spring: 30, summer: 25, autumn: 28, winter: 35 },
  },
  鱼: {
    base: 15,
    seasonal: { spring: 15, summer: 14, autumn: 15, winter: 16 },
  },
  螃蟹: {
    base: 50,
    seasonal: { spring: 40, summer: 35, autumn: 60, winter: 45 },
  },
  扇贝: {
    base: 20,
    seasonal: { spring: 22, summer: 20, autumn: 18, winter: 25 },
  },

  // 蛋奶
  鸡蛋: {
    base: 5,
    seasonal: { spring: 5, summer: 4.5, autumn: 5.5, winter: 6 },
  },
  豆腐: { base: 3, seasonal: { spring: 3, summer: 3, autumn: 3, winter: 3 } },
};

// 新鲜度等级
const FRESHNESS_LEVELS = {
  EXCELLENT: { label: "极新鲜", color: "#22c55e", days: 1 },
  GOOD: { label: "新鲜", color: "#84cc16", days: 3 },
  FAIR: { label: "一般", color: "#eab308", days: 5 },
  POOR: { label: "不新鲜", color: "#ef4444", days: 7 },
};

/**
 * 获取当前季节
 */
export function getCurrentSeason() {
  const month = new Date().getMonth() + 1; // 1-12
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}

/**
 * 检查食材是否当季
 */
export function isSeasonal(ingredientName) {
  const season = getCurrentSeason();
  const seasonalData = SEASONAL_DATABASE[season];

  for (const category of Object.values(seasonalData)) {
    if (category.some((item) => ingredientName.includes(item))) {
      return true;
    }
  }
  return false;
}

/**
 * 获取食材价格信息
 */
export function getPriceInfo(ingredientName) {
  const priceData = PRICE_DATABASE[ingredientName];
  if (!priceData) {
    return {
      current: priceData?.base || 10,
      base: priceData?.base || 10,
      trend: "stable",
      isSeasonal: false,
    };
  }

  const season = getCurrentSeason();
  const currentPrice = priceData.seasonal[season] || priceData.base;
  const priceDiff = ((currentPrice - priceData.base) / priceData.base) * 100;

  let trend = "stable";
  if (priceDiff < -10) trend = "down";
  else if (priceDiff > 10) trend = "up";

  return {
    current: currentPrice,
    base: priceData.base,
    trend,
    isSeasonal: isSeasonal(ingredientName),
    seasonalDiscount: priceDiff < 0 ? Math.abs(priceDiff).toFixed(0) : 0,
  };
}

/**
 * 获取菜谱的季节和价格标签
 */
export function getRecipeSeasonalTags(recipe) {
  const tags = [];
  let seasonalCount = 0;
  let budgetScore = 0;
  let totalIngredients = 0;

  for (const ingredient of recipe.ingredients || []) {
    totalIngredients++;
    const priceInfo = getPriceInfo(ingredient.name);

    if (priceInfo.isSeasonal) {
      seasonalCount++;
    }

    // 计算预算友好度
    if (
      priceInfo.trend === "down" ||
      priceInfo.current < priceInfo.base * 0.9
    ) {
      budgetScore += 1;
    }
  }

  // 当季优选标签
  if (seasonalCount >= totalIngredients * 0.5) {
    tags.push({
      type: "seasonal",
      label: "当季优选",
      icon: "🌱",
      color: "green",
      count: seasonalCount,
    });
  }

  // 预算友好标签
  if (budgetScore >= totalIngredients * 0.4) {
    tags.push({
      type: "budget",
      label: "预算友好",
      icon: "💰",
      color: "amber",
      discount: Math.round((budgetScore / totalIngredients) * 20),
    });
  }

  return tags;
}

/**
 * 获取食材新鲜度
 */
export function getFreshnessStatus(ingredientName, purchaseDate = null) {
  if (!purchaseDate) {
    // 默认假设今天购买
    return FRESHNESS_LEVELS.EXCELLENT;
  }

  const daysSincePurchase = Math.floor(
    (Date.now() - new Date(purchaseDate).getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysSincePurchase <= FRESHNESS_LEVELS.EXCELLENT.days) {
    return FRESHNESS_LEVELS.EXCELLENT;
  } else if (daysSincePurchase <= FRESHNESS_LEVELS.GOOD.days) {
    return FRESHNESS_LEVELS.GOOD;
  } else if (daysSincePurchase <= FRESHNESS_LEVELS.FAIR.days) {
    return FRESHNESS_LEVELS.FAIR;
  }
  return FRESHNESS_LEVELS.POOR;
}

/**
 * 获取价格趋势数据（用于图表）
 */
export function getPriceTrendData(ingredientName, days = 7) {
  const priceInfo = getPriceInfo(ingredientName);
  const data = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    // 模拟价格波动
    const randomFactor = 0.9 + Math.random() * 0.2;
    const price = priceInfo.current * randomFactor;

    data.push({
      date: date.toLocaleDateString("zh-CN", {
        month: "short",
        day: "numeric",
      }),
      price: Number(price.toFixed(2)),
    });
  }

  return data;
}

/**
 * 获取次日连贯性菜谱推荐
 * 基于冰箱剩余食材推荐，结合保质期优先级
 */
export function getNextDayRecommendations(currentRecipe, availableIngredients) {
  const currentIngredients = new Set(
    currentRecipe.ingredients?.map((i) => i.name) || [],
  );
  const availableNames = new Set(availableIngredients.map((i) => i.name));

  // 找出当前菜谱使用但未用完的食材，并计算保质期优先级
  const leftoverCandidates = [];
  const priorityIngredients = [];

  for (const ing of currentRecipe.ingredients || []) {
    if (availableNames.has(ing.name)) {
      leftoverCandidates.push(ing.name);

      // 查找食材详细信息以获取保质期
      const availableIng = availableIngredients.find(
        (i) => i.name === ing.name,
      );
      if (availableIng) {
        const daysStored = availableIng.addedAt
          ? Math.floor(
              (Date.now() - availableIng.addedAt) / (1000 * 60 * 60 * 24),
            )
          : 0;

        // 根据食材类型估算保质期（简化逻辑）
        const shelfLife = getEstimatedShelfLife(ing.name);
        const remainingDays = shelfLife - daysStored;

        if (remainingDays <= 2) {
          priorityIngredients.push({
            name: ing.name,
            remainingDays,
            urgency:
              remainingDays <= 0
                ? "expired"
                : remainingDays === 1
                  ? "critical"
                  : "warning",
          });
        }
      }
    }
  }

  // 生成推荐原因
  let recommendationReason = "";
  let priority = "normal";

  if (priorityIngredients.length > 0) {
    // 有即将过期的食材，优先推荐
    const urgentItems = priorityIngredients.filter(
      (p) => p.urgency === "critical" || p.urgency === "expired",
    );
    if (urgentItems.length > 0) {
      recommendationReason = `⚠️ ${urgentItems.map((i) => i.name).join("、")}即将过期，建议优先使用`;
      priority = "high";
    } else {
      recommendationReason = `建议明日继续使用：${priorityIngredients
        .slice(0, 3)
        .map((i) => i.name)
        .join("、")}（保质期剩余${priorityIngredients[0].remainingDays}天）`;
      priority = "medium";
    }
  } else if (leftoverCandidates.length > 0) {
    recommendationReason = `建议明日继续使用：${leftoverCandidates.slice(0, 3).join("、")}等食材，减少浪费`;
    priority = leftoverCandidates.length > 2 ? "high" : "normal";
  } else {
    recommendationReason = "建议明日尝试新食材搭配，保持饮食多样性";
    priority = "low";
  }

  return {
    leftoverIngredients: leftoverCandidates,
    priorityIngredients,
    recommendationReason,
    priority,
    wasteReduction:
      leftoverCandidates.length > 0
        ? Math.round(leftoverCandidates.length * 15)
        : 0, // 预估减少浪费百分比
  };
}

/**
 * 估算食材保质期（天）
 */
function getEstimatedShelfLife(ingredientName) {
  // 蔬菜类
  const vegetables = [
    "西红柿",
    "土豆",
    "胡萝卜",
    "黄瓜",
    "茄子",
    "白菜",
    "菠菜",
    "洋葱",
    "葱",
    "大蒜",
    "芹菜",
    "青椒",
    "南瓜",
  ];
  // 肉类
  const meats = [
    "猪肉",
    "牛肉",
    "鸡肉",
    "鸭肉",
    "肉馅",
    "排骨",
    "培根",
    "火腿",
  ];
  // 海鲜
  const seafood = [
    "鱼",
    "虾",
    "蟹",
    "鱿鱼",
    "扇贝",
    "蛤蜊",
    "三文鱼",
    "金枪鱼",
  ];
  // 蛋奶
  const dairy = ["鸡蛋", "牛奶", "酸奶", "奶酪", "黄油", "淡奶油", "豆腐"];
  // 主食
  const staples = [
    "米饭",
    "面条",
    "面包",
    "面粉",
    "意大利面",
    "米粉",
    "饺子皮",
    "玉米",
    "红薯",
  ];

  if (vegetables.some((v) => ingredientName.includes(v))) return 5;
  if (meats.some((m) => ingredientName.includes(m))) return 3;
  if (seafood.some((s) => ingredientName.includes(s))) return 2;
  if (dairy.some((d) => ingredientName.includes(d))) return 7;
  if (staples.some((s) => ingredientName.includes(s))) return 10;

  return 5; // 默认5天
}

/**
 * 获取剩余食材清单（带保质期信息）
 */
export function getLeftoverIngredientsWithExpiry(
  availableIngredients,
  usedRecipes = [],
) {
  const usedIngredients = new Set();

  // 收集已使用的食材
  for (const recipe of usedRecipes) {
    for (const ing of recipe.ingredients || []) {
      if (ing.owned || ing.status === "have") {
        usedIngredients.add(ing.name);
      }
    }
  }

  // 找出未使用的食材并计算保质期状态
  const leftovers = availableIngredients
    .filter((ing) => !usedIngredients.has(ing.name))
    .map((ing) => {
      const daysStored = ing.addedAt
        ? Math.floor((Date.now() - ing.addedAt) / (1000 * 60 * 60 * 24))
        : 0;
      const shelfLife = getEstimatedShelfLife(ing.name);
      const remainingDays = shelfLife - daysStored;

      return {
        ...ing,
        daysStored,
        shelfLife,
        remainingDays,
        status:
          remainingDays <= 0
            ? "expired"
            : remainingDays <= 2
              ? "urgent"
              : remainingDays <= 5
                ? "warning"
                : "fresh",
      };
    })
    .sort((a, b) => a.remainingDays - b.remainingDays); // 按保质期排序

  return leftovers;
}

/**
 * 计算菜谱预估成本
 */
export function calculateRecipeCost(recipe) {
  let totalCost = 0;
  let seasonalSavings = 0;
  const ingredientCosts = [];

  for (const ingredient of recipe.ingredients || []) {
    const priceInfo = getPriceInfo(ingredient.name);
    const quantity = ingredient.quantity || 1;
    const unit = ingredient.unit || "g";

    // 简单估算：假设500g为基准
    let weightFactor = 1;
    if (unit === "g") weightFactor = quantity / 500;
    else if (unit === "kg") weightFactor = quantity * 2;
    else if (["个", "只", "条"].includes(unit)) weightFactor = quantity * 0.3;
    else if (["ml", "毫升"].includes(unit)) weightFactor = quantity / 500;
    else if (["l", "升"].includes(unit)) weightFactor = quantity * 2;

    const cost = priceInfo.current * weightFactor;
    totalCost += cost;

    // 记录每个食材的成本
    ingredientCosts.push({
      name: ingredient.name,
      cost: Number(cost.toFixed(2)),
      isSeasonal: priceInfo.isSeasonal,
      discount: priceInfo.seasonalDiscount || 0,
    });

    if (priceInfo.isSeasonal && priceInfo.seasonalDiscount > 0) {
      seasonalSavings += cost * (priceInfo.seasonalDiscount / 100);
    }
  }

  return {
    total: Number(totalCost.toFixed(2)),
    seasonalSavings: Number(seasonalSavings.toFixed(2)),
    perServing: Number((totalCost / (recipe.servings || 2)).toFixed(2)),
    ingredientCosts,
    budgetLevel: totalCost < 15 ? "low" : totalCost < 30 ? "medium" : "high",
  };
}

/**
 * 获取预算友好型优化建议
 */
export function getBudgetOptimizationTips(recipe) {
  const tips = [];
  const cost = calculateRecipeCost(recipe);

  // 1. 食材替换建议
  const substitutionSuggestions = [];
  for (const ing of recipe.ingredients || []) {
    const alternatives = getBudgetFriendlyAlternatives(ing.name);
    if (alternatives.length > 0) {
      substitutionSuggestions.push({
        original: ing.name,
        alternatives: alternatives.slice(0, 3),
      });
    }
  }

  if (substitutionSuggestions.length > 0) {
    tips.push({
      type: "substitution",
      title: "💡 食材替换建议",
      content: substitutionSuggestions,
    });
  }

  // 2. 批量烹饪方案
  if (cost.total < 20 && recipe.ingredients?.length >= 3) {
    tips.push({
      type: "batch",
      title: "📦 批量烹饪方案",
      content: `这道菜成本低（¥${cost.total}）、食材简单，适合批量制作。建议一次做2-3份，冷藏保存2-3天或冷冻保存1周。`,
    });
  }

  // 3. 性价比分析
  const expensiveIngredients =
    cost.ingredientCosts?.filter((i) => i.cost > 8) || [];
  if (expensiveIngredients.length > 0) {
    tips.push({
      type: "cost",
      title: "💰 成本分析",
      content: expensiveIngredients
        .map(
          (i) =>
            `${i.name}占成本较高(¥${i.cost})，${i.isSeasonal ? "当前正值当季，价格较优" : "建议关注促销活动"}`,
        )
        .join("；"),
    });
  }

  // 4. 季节性采购建议
  const seasonalIngredients =
    cost.ingredientCosts?.filter((i) => i.isSeasonal) || [];
  if (seasonalIngredients.length > 0) {
    tips.push({
      type: "seasonal",
      title: "🌱 当季采购优势",
      content: `${seasonalIngredients.map((i) => i.name).join("、")}正值当季，营养更丰富、价格更实惠，建议多采购。`,
    });
  }

  return tips;
}

/**
 * 获取预算友好的食材替代方案
 */
function getBudgetFriendlyAlternatives(ingredientName) {
  const alternatives = {
    // 肉类替代
    牛肉: ["猪肉", "鸡肉", "豆腐"],
    羊肉: ["猪肉", "鸡肉"],
    猪肉: ["鸡肉", "豆腐", "鸡蛋"],
    鸡肉: ["鸡蛋", "豆腐"],
    // 海鲜替代
    虾: ["鸡蛋", "豆腐", "鸡肉"],
    螃蟹: ["花蛤", "鸡蛋"],
    三文鱼: ["带鱼", "黄鱼"],
    扇贝: ["花蛤", "蛤蜊"],
    // 蔬菜替代（当季替代）
    芦笋: ["芹菜", "韭菜"],
    香椿: ["韭菜", "葱"],
    // 蛋奶替代
    牛奶: ["豆浆", "水"],
    奶酪: ["芝士片", "酸奶"],
    黄油: ["食用油", "橄榄油"],
  };

  return alternatives[ingredientName] || [];
}

/**
 * 获取当季本地食材推荐
 */
export function getLocalSeasonalRecommendations(userLocation = null) {
  const currentSeason = getCurrentSeason();
  const seasonalData = SEASONAL_DATABASE[currentSeason];
  const month = new Date().getMonth() + 1;

  const recommendations = [];

  // 蔬菜推荐
  if (seasonalData.vegetables) {
    recommendations.push({
      category: "vegetables",
      categoryName: "蔬菜",
      items: seasonalData.vegetables.slice(0, 5).map((name) => ({
        name,
        benefits: getNutritionBenefits(name),
        alternatives: getSeasonalAlternatives(name),
      })),
    });
  }

  // 水果推荐
  if (seasonalData.fruits) {
    recommendations.push({
      category: "fruits",
      categoryName: "水果",
      items: seasonalData.fruits.slice(0, 4).map((name) => ({
        name,
        benefits: getNutritionBenefits(name),
        alternatives: getSeasonalAlternatives(name),
      })),
    });
  }

  // 海鲜/肉类推荐
  if (seasonalData.seafood) {
    recommendations.push({
      category: "seafood",
      categoryName: "海鲜",
      items: seasonalData.seafood.slice(0, 3).map((name) => ({
        name,
        benefits: getNutritionBenefits(name),
        alternatives: getSeasonalAlternatives(name),
      })),
    });
  }

  return {
    season: currentSeason,
    seasonName: getSeasonName(currentSeason),
    month,
    recommendations,
    location: userLocation || "本地",
  };
}

/**
 * 获取季节名称
 */
function getSeasonName(season) {
  const names = {
    spring: "春季",
    summer: "夏季",
    autumn: "秋季",
    winter: "冬季",
  };
  return names[season] || season;
}

/**
 * 获取食材营养优势
 */
function getNutritionBenefits(ingredientName) {
  const benefits = {
    // 春季
    芦笋: "富含叶酸和维生素K，有助于细胞修复",
    春笋: "高纤维低热量，促进消化",
    菠菜: "铁质丰富，补血养颜",
    韭菜: "温阳补肾，含硫化物有益心血管",
    香椿: "维生素C含量高，抗氧化",
    草莓: "维生素C之王，美白抗氧化",
    樱桃: "含铁丰富，改善贫血",
    // 夏季
    黄瓜: "水分充足，清热解暑",
    西红柿: "番茄红素丰富，抗氧化",
    苦瓜: "清热降火，调节血糖",
    西瓜: "补水消暑，富含番茄红素",
    桃子: "润肺止咳，富含维生素A",
    荔枝: "补充能量，维生素C丰富",
    小龙虾: "蛋白质丰富，低脂肪",
    // 秋季
    莲藕: "清热润肺，健脾开胃",
    山药: "健脾益胃，增强免疫力",
    南瓜: "β-胡萝卜素丰富，护眼",
    红薯: "膳食纤维丰富，饱腹感强",
    苹果: "果胶丰富，调节肠胃",
    梨: "润肺止咳，水分充足",
    大闸蟹: "蛋白质丰富，含多种微量元素",
    // 冬季
    白菜: "维生素C丰富，耐储存",
    萝卜: "消食化痰，冬季滋补",
    冬笋: "鲜嫩爽口，低热量",
    橙子: "维生素C丰富，增强免疫力",
    羊肉: "温补驱寒，蛋白质丰富",
  };

  return benefits[ingredientName] || "营养丰富，当季新鲜";
}

/**
 * 获取当季食材的替代方案
 */
function getSeasonalAlternatives(ingredientName) {
  const alternatives = {
    芦笋: ["芹菜", "莴笋"],
    春笋: ["冬笋", "莴笋"],
    香椿: ["韭菜", "葱"],
    草莓: ["樱桃", "桑葚"],
    荔枝: ["龙眼", "葡萄"],
    大闸蟹: ["鲈鱼", "带鱼"],
    莲藕: ["山药", "芋头"],
    冬笋: ["春笋", "莴笋"],
  };

  return alternatives[ingredientName] || [];
}
