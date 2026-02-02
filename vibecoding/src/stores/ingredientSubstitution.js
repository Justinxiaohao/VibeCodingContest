import { ref, computed } from "vue";
import { defineStore } from "pinia";

/**
 * 智能食材替代引擎 Store
 * 基于风味化学相似度、质地匹配度和本地市场可获得性三维度算法
 */

// ==================== 食材替代数据库 ====================
// 风味化学特征（0-100分）
const FLAVOR_PROFILES = {
  // 肉类
  pork: { umami: 75, fat: 70, sweetness: 30, aroma: 60, protein: 85 },
  beef: { umami: 85, fat: 65, sweetness: 25, aroma: 80, protein: 90 },
  chicken: { umami: 60, fat: 40, sweetness: 20, aroma: 45, protein: 85 },
  duck: { umami: 70, fat: 80, sweetness: 35, aroma: 75, protein: 80 },
  minced_pork: { umami: 75, fat: 70, sweetness: 30, aroma: 60, protein: 85 },
  ribs: { umami: 80, fat: 75, sweetness: 30, aroma: 70, protein: 85 },
  bacon: { umami: 85, fat: 90, sweetness: 40, aroma: 90, protein: 70 },
  ham: { umami: 80, fat: 60, sweetness: 35, aroma: 75, protein: 75 },

  // 海鲜
  fish: { umami: 70, fat: 30, sweetness: 25, aroma: 55, protein: 85 },
  shrimp: { umami: 80, fat: 20, sweetness: 40, aroma: 60, protein: 90 },
  crab: { umami: 85, fat: 25, sweetness: 50, aroma: 70, protein: 88 },
  squid: { umami: 75, fat: 15, sweetness: 20, aroma: 50, protein: 85 },
  scallop: { umami: 90, fat: 20, sweetness: 55, aroma: 65, protein: 88 },
  clam: { umami: 80, fat: 20, sweetness: 45, aroma: 60, protein: 82 },
  salmon: { umami: 85, fat: 70, sweetness: 30, aroma: 75, protein: 88 },
  tuna: { umami: 80, fat: 40, sweetness: 25, aroma: 60, protein: 92 },

  // 蔬菜
  tomato: { umami: 40, fat: 5, sweetness: 60, aroma: 50, acidity: 70 },
  potato: { umami: 30, fat: 5, sweetness: 50, aroma: 30, starch: 85 },
  carrot: { umami: 25, fat: 5, sweetness: 70, aroma: 35, fiber: 60 },
  cucumber: { umami: 15, fat: 0, sweetness: 30, aroma: 20, moisture: 95 },
  eggplant: { umami: 35, fat: 5, sweetness: 40, aroma: 30, fiber: 70 },
  cabbage: { umami: 20, fat: 5, sweetness: 35, aroma: 25, fiber: 65 },
  spinach: { umami: 30, fat: 5, sweetness: 25, aroma: 35, minerals: 80 },
  onion: { umami: 40, fat: 5, sweetness: 55, aroma: 80, pungency: 75 },
  scallion: { umami: 35, fat: 5, sweetness: 40, aroma: 85, pungency: 70 },
  garlic: { umami: 50, fat: 5, sweetness: 30, aroma: 95, pungency: 90 },

  // 蛋奶
  egg: { umami: 55, fat: 60, sweetness: 30, aroma: 50, protein: 95 },
  milk: { umami: 30, fat: 50, sweetness: 55, aroma: 40, protein: 60 },
  yogurt: { umami: 35, fat: 40, sweetness: 50, aroma: 45, acidity: 60 },
  cheese: { umami: 80, fat: 75, sweetness: 35, aroma: 85, protein: 85 },
  butter: { umami: 40, fat: 95, sweetness: 30, aroma: 70, dairy: 100 },
  cream: { umami: 35, fat: 90, sweetness: 40, aroma: 60, dairy: 100 },
  tofu: { umami: 40, fat: 30, sweetness: 25, aroma: 20, protein: 70 },
  quail_egg: { umami: 55, fat: 60, sweetness: 30, aroma: 50, protein: 90 },

  // 主食
  rice: { umami: 20, fat: 5, sweetness: 40, aroma: 30, starch: 90 },
  noodles: { umami: 25, fat: 10, sweetness: 35, aroma: 35, starch: 85 },
  bread: { umami: 30, fat: 20, sweetness: 45, aroma: 60, starch: 80 },
  flour: { umami: 20, fat: 10, sweetness: 30, aroma: 35, starch: 90 },
  pasta: { umami: 25, fat: 10, sweetness: 35, aroma: 35, starch: 85 },
  rice_noodle: { umami: 20, fat: 5, sweetness: 35, aroma: 30, starch: 85 },
  dumpling_wrapper: {
    umami: 25,
    fat: 10,
    sweetness: 35,
    aroma: 35,
    starch: 80,
  },
  corn: { umami: 30, fat: 15, sweetness: 75, aroma: 55, fiber: 70 },
  sweet_potato: { umami: 30, fat: 5, sweetness: 85, aroma: 50, starch: 80 },

  // 植物基替代
  tofu_firm: { umami: 40, fat: 35, sweetness: 25, aroma: 25, protein: 75 },
  tempeh: { umami: 60, fat: 40, sweetness: 30, aroma: 55, protein: 80 },
  seitan: { umami: 50, fat: 15, sweetness: 25, aroma: 40, protein: 85 },
  mushroom_king: { umami: 85, fat: 10, sweetness: 30, aroma: 70, texture: 75 },
  jackfruit: { umami: 25, fat: 5, sweetness: 50, aroma: 35, texture: 70 },
  lentils: { umami: 45, fat: 10, sweetness: 35, aroma: 40, protein: 80 },
  chickpeas: { umami: 40, fat: 25, sweetness: 40, aroma: 35, protein: 75 },
  cashew_cream: { umami: 35, fat: 85, sweetness: 35, aroma: 50, dairy: 80 },
  coconut_milk: { umami: 25, fat: 80, sweetness: 45, aroma: 60, dairy: 70 },
  oat_milk: { umami: 20, fat: 30, sweetness: 50, aroma: 40, dairy: 60 },
  almond_milk: { umami: 20, fat: 35, sweetness: 45, aroma: 50, dairy: 55 },

  // 调味料
  soy_sauce: { umami: 95, fat: 0, sweetness: 30, aroma: 70, saltiness: 90 },
  oyster_sauce: { umami: 90, fat: 10, sweetness: 50, aroma: 65, saltiness: 70 },
  vinegar: { umami: 20, fat: 0, sweetness: 25, aroma: 50, acidity: 95 },
  cooking_wine: { umami: 30, fat: 0, sweetness: 40, aroma: 80, alcohol: 70 },
  sugar: { umami: 0, fat: 0, sweetness: 100, aroma: 0 },
  salt: { umami: 50, fat: 0, sweetness: 0, aroma: 0, saltiness: 100 },
  pepper: { umami: 30, fat: 10, sweetness: 15, aroma: 85, pungency: 90 },
  chili: { umami: 40, fat: 15, sweetness: 25, aroma: 70, pungency: 95 },
  ketchup: { umami: 45, fat: 5, sweetness: 70, aroma: 50, acidity: 60 },
  sesame_oil: { umami: 35, fat: 100, sweetness: 20, aroma: 90 },
};

// 质地特征（0-100分）
const TEXTURE_PROFILES = {
  pork: {
    tenderness: 65,
    firmness: 60,
    fibrous: 70,
    moisture: 60,
    chewiness: 65,
  },
  beef: {
    tenderness: 60,
    firmness: 70,
    fibrous: 80,
    moisture: 55,
    chewiness: 75,
  },
  chicken: {
    tenderness: 75,
    firmness: 50,
    fibrous: 60,
    moisture: 70,
    chewiness: 55,
  },
  duck: {
    tenderness: 70,
    firmness: 60,
    fibrous: 65,
    moisture: 65,
    chewiness: 60,
  },
  minced_pork: {
    tenderness: 80,
    firmness: 40,
    fibrous: 30,
    moisture: 65,
    chewiness: 50,
  },
  ribs: {
    tenderness: 55,
    firmness: 75,
    fibrous: 85,
    moisture: 50,
    chewiness: 80,
  },
  bacon: {
    tenderness: 60,
    firmness: 55,
    fibrous: 50,
    moisture: 45,
    chewiness: 55,
  },
  ham: {
    tenderness: 65,
    firmness: 70,
    fibrous: 60,
    moisture: 60,
    chewiness: 60,
  },

  fish: {
    tenderness: 80,
    firmness: 40,
    fibrous: 30,
    moisture: 75,
    chewiness: 40,
  },
  shrimp: {
    tenderness: 85,
    firmness: 55,
    fibrous: 40,
    moisture: 70,
    chewiness: 60,
  },
  crab: {
    tenderness: 75,
    firmness: 50,
    fibrous: 45,
    moisture: 70,
    chewiness: 55,
  },
  squid: {
    tenderness: 70,
    firmness: 65,
    fibrous: 50,
    moisture: 65,
    chewiness: 80,
  },
  scallop: {
    tenderness: 90,
    firmness: 45,
    fibrous: 25,
    moisture: 80,
    chewiness: 35,
  },
  clam: {
    tenderness: 70,
    firmness: 40,
    fibrous: 20,
    moisture: 75,
    chewiness: 30,
  },
  salmon: {
    tenderness: 85,
    firmness: 45,
    fibrous: 40,
    moisture: 75,
    chewiness: 45,
  },
  tuna: {
    tenderness: 75,
    firmness: 60,
    fibrous: 55,
    moisture: 65,
    chewiness: 65,
  },

  tomato: {
    tenderness: 70,
    firmness: 35,
    fibrous: 30,
    moisture: 90,
    chewiness: 25,
  },
  potato: {
    tenderness: 60,
    firmness: 70,
    fibrous: 40,
    moisture: 65,
    chewiness: 50,
  },
  carrot: {
    tenderness: 50,
    firmness: 80,
    fibrous: 70,
    moisture: 55,
    chewiness: 70,
  },
  cucumber: {
    tenderness: 75,
    firmness: 45,
    fibrous: 30,
    moisture: 95,
    chewiness: 30,
  },
  eggplant: {
    tenderness: 85,
    firmness: 25,
    fibrous: 35,
    moisture: 85,
    chewiness: 30,
  },
  cabbage: {
    tenderness: 65,
    firmness: 50,
    fibrous: 55,
    moisture: 80,
    chewiness: 45,
  },
  spinach: {
    tenderness: 90,
    firmness: 20,
    fibrous: 40,
    moisture: 85,
    chewiness: 35,
  },
  onion: {
    tenderness: 55,
    firmness: 75,
    fibrous: 60,
    moisture: 70,
    chewiness: 60,
  },
  scallion: {
    tenderness: 70,
    firmness: 40,
    fibrous: 35,
    moisture: 80,
    chewiness: 35,
  },
  garlic: {
    tenderness: 40,
    firmness: 85,
    fibrous: 70,
    moisture: 50,
    chewiness: 80,
  },

  egg: {
    tenderness: 85,
    firmness: 35,
    fibrous: 20,
    moisture: 75,
    chewiness: 30,
  },
  milk: {
    tenderness: 95,
    firmness: 5,
    fibrous: 0,
    moisture: 100,
    chewiness: 0,
  },
  yogurt: {
    tenderness: 90,
    firmness: 15,
    fibrous: 5,
    moisture: 85,
    chewiness: 10,
  },
  cheese: {
    tenderness: 60,
    firmness: 75,
    fibrous: 40,
    moisture: 45,
    chewiness: 70,
  },
  butter: {
    tenderness: 95,
    firmness: 30,
    fibrous: 0,
    moisture: 20,
    chewiness: 5,
  },
  cream: {
    tenderness: 95,
    firmness: 10,
    fibrous: 0,
    moisture: 90,
    chewiness: 5,
  },
  tofu: {
    tenderness: 80,
    firmness: 35,
    fibrous: 25,
    moisture: 85,
    chewiness: 30,
  },
  quail_egg: {
    tenderness: 85,
    firmness: 35,
    fibrous: 20,
    moisture: 75,
    chewiness: 30,
  },

  rice: {
    tenderness: 75,
    firmness: 45,
    fibrous: 20,
    moisture: 60,
    chewiness: 40,
  },
  noodles: {
    tenderness: 70,
    firmness: 50,
    fibrous: 30,
    moisture: 55,
    chewiness: 65,
  },
  bread: {
    tenderness: 65,
    firmness: 40,
    fibrous: 35,
    moisture: 45,
    chewiness: 45,
  },
  flour: {
    tenderness: 50,
    firmness: 60,
    fibrous: 30,
    moisture: 40,
    chewiness: 50,
  },
  pasta: {
    tenderness: 65,
    firmness: 60,
    fibrous: 35,
    moisture: 50,
    chewiness: 70,
  },
  rice_noodle: {
    tenderness: 80,
    firmness: 35,
    fibrous: 25,
    moisture: 65,
    chewiness: 45,
  },
  dumpling_wrapper: {
    tenderness: 75,
    firmness: 40,
    fibrous: 25,
    moisture: 55,
    chewiness: 50,
  },
  corn: {
    tenderness: 60,
    firmness: 65,
    fibrous: 70,
    moisture: 55,
    chewiness: 75,
  },
  sweet_potato: {
    tenderness: 70,
    firmness: 55,
    fibrous: 50,
    moisture: 60,
    chewiness: 60,
  },

  // 植物基替代
  tofu_firm: {
    tenderness: 70,
    firmness: 60,
    fibrous: 40,
    moisture: 70,
    chewiness: 55,
  },
  tempeh: {
    tenderness: 60,
    firmness: 70,
    fibrous: 65,
    moisture: 55,
    chewiness: 75,
  },
  seitan: {
    tenderness: 55,
    firmness: 75,
    fibrous: 80,
    moisture: 45,
    chewiness: 85,
  },
  mushroom_king: {
    tenderness: 65,
    firmness: 55,
    fibrous: 50,
    moisture: 75,
    chewiness: 60,
  },
  jackfruit: {
    tenderness: 60,
    firmness: 50,
    fibrous: 45,
    moisture: 65,
    chewiness: 55,
  },
  lentils: {
    tenderness: 50,
    firmness: 45,
    fibrous: 35,
    moisture: 60,
    chewiness: 45,
  },
  chickpeas: {
    tenderness: 55,
    firmness: 50,
    fibrous: 40,
    moisture: 55,
    chewiness: 50,
  },
  cashew_cream: {
    tenderness: 95,
    firmness: 15,
    fibrous: 0,
    moisture: 85,
    chewiness: 10,
  },
  coconut_milk: {
    tenderness: 95,
    firmness: 10,
    fibrous: 0,
    moisture: 90,
    chewiness: 5,
  },
  oat_milk: {
    tenderness: 95,
    firmness: 5,
    fibrous: 0,
    moisture: 95,
    chewiness: 0,
  },
  almond_milk: {
    tenderness: 95,
    firmness: 5,
    fibrous: 0,
    moisture: 95,
    chewiness: 0,
  },
};

// 本地市场可获得性评分（0-100，基于中国市场）
const AVAILABILITY_SCORES = {
  // 常见食材 - 几乎所有超市都有
  pork: 98,
  beef: 95,
  chicken: 98,
  egg: 99,
  milk: 99,
  tomato: 98,
  potato: 98,
  carrot: 98,
  cucumber: 97,
  onion: 98,
  garlic: 98,
  scallion: 95,
  cabbage: 96,
  spinach: 90,
  rice: 99,
  noodles: 99,
  flour: 99,
  tofu: 97,
  soy_sauce: 99,
  vinegar: 99,
  sugar: 99,
  salt: 99,
  cooking_wine: 95,
  pepper: 96,
  chili: 95,
  sesame_oil: 94,

  // 较常见食材
  duck: 85,
  minced_pork: 90,
  ribs: 88,
  bacon: 75,
  ham: 80,
  fish: 85,
  shrimp: 82,
  squid: 70,
  clam: 65,
  eggplant: 90,
  corn: 92,
  sweet_potato: 88,
  yogurt: 90,
  cheese: 75,
  butter: 85,
  cream: 70,
  bread: 90,
  pasta: 75,
  rice_noodle: 80,
  dumpling_wrapper: 85,
  oyster_sauce: 95,
  ketchup: 95,

  // 相对少见
  crab: 60,
  scallop: 55,
  salmon: 65,
  tuna: 50,
  quail_egg: 60,

  // 植物基替代 - 大超市和线上容易获得
  tofu_firm: 95,
  tempeh: 45,
  seitan: 40,
  mushroom_king: 75,
  jackfruit: 30,
  lentils: 60,
  chickpeas: 55,
  cashew_cream: 35,
  coconut_milk: 80,
  oat_milk: 75,
  almond_milk: 70,
};

// 过敏原信息
const ALLERGEN_INFO = {
  pork: [],
  beef: [],
  chicken: [],
  duck: [],
  fish: ["fish"],
  shrimp: ["shellfish"],
  crab: ["shellfish"],
  squid: ["shellfish"],
  scallop: ["shellfish"],
  clam: ["shellfish"],
  salmon: ["fish"],
  tuna: ["fish"],
  egg: ["egg"],
  milk: ["dairy"],
  yogurt: ["dairy"],
  cheese: ["dairy"],
  butter: ["dairy"],
  cream: ["dairy"],
  quail_egg: ["egg"],
  bread: ["gluten"],
  flour: ["gluten"],
  pasta: ["gluten"],
  dumpling_wrapper: ["gluten"],
  tofu: ["soy"],
  tofu_firm: ["soy"],
  tempeh: ["soy"],
  seitan: ["gluten"],
  soy_sauce: ["soy", "gluten"],
  oyster_sauce: ["shellfish", "soy"],
  cashew_cream: ["tree_nuts"],
  almond_milk: ["tree_nuts"],
};

// 饮食类型标签
const DIET_TYPES = {
  vegan: [
    "tofu",
    "tofu_firm",
    "tempeh",
    "seitan",
    "mushroom_king",
    "jackfruit",
    "lentils",
    "chickpeas",
    "cashew_cream",
    "coconut_milk",
    "oat_milk",
    "almond_milk",
  ],
  vegetarian: [
    "egg",
    "milk",
    "yogurt",
    "cheese",
    "butter",
    "cream",
    "quail_egg",
  ],
  pescatarian: [
    "fish",
    "shrimp",
    "crab",
    "squid",
    "scallop",
    "clam",
    "salmon",
    "tuna",
  ],
  gluten_free: ["rice", "rice_noodle", "corn", "sweet_potato", "potato"],
};

// ==================== 替代规则数据库 ====================
const SUBSTITUTION_RULES = {
  // 肉类替代
  pork: {
    alternatives: [
      { id: "chicken", ratio: 1.0, note: "口感更嫩，需增加油脂" },
      { id: "beef", ratio: 0.9, note: "风味更浓郁，缩短烹饪时间" },
      {
        id: "tofu_firm",
        ratio: 1.2,
        note: "植物基选择，需加重调味",
        tags: ["vegan"],
      },
      { id: "tempeh", ratio: 1.0, note: "坚果风味，适合煎炒", tags: ["vegan"] },
      {
        id: "mushroom_king",
        ratio: 1.5,
        note: "鲜味浓郁，质地类似",
        tags: ["vegan"],
      },
    ],
    cookingAdjustments: {
      chicken: { heat: -1, time: -10, seasoning: "增加1勺油，适当多加酱油" },
      beef: { heat: 0, time: -15, seasoning: "无需额外调味" },
      tofu_firm: { heat: 0, time: -5, seasoning: "增加酱油和五香粉，先煎定型" },
      tempeh: { heat: -1, time: 0, seasoning: "可用酱油腌制增加鲜味" },
      mushroom_king: { heat: -1, time: -10, seasoning: "本身鲜味足，盐量减半" },
    },
  },
  beef: {
    alternatives: [
      { id: "pork", ratio: 1.1, note: "口感更嫩，延长炖煮时间" },
      { id: "chicken", ratio: 1.0, note: "更清淡健康" },
      { id: "seitan", ratio: 1.0, note: "质地最接近牛肉", tags: ["vegan"] },
      { id: "mushroom_king", ratio: 1.5, note: "适合快炒", tags: ["vegan"] },
      { id: "tempeh", ratio: 1.0, note: "煎烤效果好", tags: ["vegan"] },
    ],
    cookingAdjustments: {
      pork: { heat: 0, time: 20, seasoning: "增加香料如八角、桂皮" },
      chicken: { heat: -1, time: -20, seasoning: "增加酱油提色" },
      seitan: { heat: 0, time: -10, seasoning: "用酱油和红酒腌制" },
      mushroom_king: { heat: -1, time: -15, seasoning: "减少盐，增加黑胡椒" },
      tempeh: { heat: -1, time: -5, seasoning: "切片后煎至金黄" },
    },
  },
  chicken: {
    alternatives: [
      { id: "pork", ratio: 1.0, note: "口感更扎实" },
      { id: "tofu_firm", ratio: 1.3, note: "清淡健康", tags: ["vegan"] },
      {
        id: "jackfruit",
        ratio: 1.5,
        note: "撕丝后质地类似鸡肉",
        tags: ["vegan"],
      },
      { id: "mushroom_king", ratio: 1.5, note: "鲜味浓郁", tags: ["vegan"] },
    ],
    cookingAdjustments: {
      pork: { heat: 0, time: 10, seasoning: "减少油脂用量" },
      tofu_firm: { heat: 0, time: -5, seasoning: "先煎后炒，增加姜蒜" },
      jackfruit: { heat: -1, time: 15, seasoning: "用鸡汤或蔬菜高汤炖煮" },
      mushroom_king: { heat: -1, time: -10, seasoning: "切片后快炒保持脆嫩" },
    },
  },

  // 海鲜替代
  shrimp: {
    alternatives: [
      { id: "scallop", ratio: 0.8, note: "更鲜甜，价格较高" },
      { id: "squid", ratio: 1.0, note: "口感Q弹" },
      { id: "mushroom_king", ratio: 1.5, note: "切成虾状", tags: ["vegan"] },
      { id: "tofu_firm", ratio: 1.2, note: "裹粉炸制", tags: ["vegan"] },
    ],
    cookingAdjustments: {
      scallop: { heat: -1, time: -2, seasoning: "减少烹饪时间，保持嫩度" },
      squid: { heat: 2, time: -3, seasoning: "大火快炒，避免过老" },
      mushroom_king: { heat: 0, time: -3, seasoning: "切花刀，用海鲜酱调味" },
      tofu_firm: { heat: 1, time: 5, seasoning: "裹淀粉炸后翻炒" },
    },
  },
  fish: {
    alternatives: [
      { id: "tofu_firm", ratio: 1.5, note: "清蒸红烧皆宜", tags: ["vegan"] },
      { id: "mushroom_king", ratio: 1.5, note: "切片煎制", tags: ["vegan"] },
    ],
    cookingAdjustments: {
      tofu_firm: { heat: 0, time: -5, seasoning: "用豆豉和葱提鲜" },
      mushroom_king: { heat: -1, time: -5, seasoning: "煎至两面金黄" },
    },
  },

  // 蛋奶替代
  egg: {
    alternatives: [
      { id: "tofu", ratio: 1.0, note: "炒蛋质感，用姜黄调色", tags: ["vegan"] },
      { id: "quail_egg", ratio: 4, note: "营养更丰富，口感更嫩" },
    ],
    cookingAdjustments: {
      tofu: { heat: 0, time: 0, seasoning: "加姜黄粉调色，营养酵母增香" },
      quail_egg: { heat: -1, time: -2, seasoning: "煮制时间缩短" },
    },
  },
  milk: {
    alternatives: [
      { id: "oat_milk", ratio: 1.0, note: "口感最接近牛奶", tags: ["vegan"] },
      { id: "almond_milk", ratio: 1.0, note: "清爽坚果香", tags: ["vegan"] },
      { id: "coconut_milk", ratio: 0.8, note: "浓郁热带风", tags: ["vegan"] },
    ],
    cookingAdjustments: {
      oat_milk: { heat: 0, time: 0, seasoning: "直接替换，加热需搅拌防糊" },
      almond_milk: { heat: 0, time: 0, seasoning: "避免高温煮沸" },
      coconut_milk: { heat: 0, time: 0, seasoning: "适合咖喱和甜品" },
    },
  },
  cream: {
    alternatives: [
      { id: "cashew_cream", ratio: 1.0, note: "浓郁顺滑", tags: ["vegan"] },
      {
        id: "coconut_milk",
        ratio: 1.0,
        note: "需冷藏分离浓稠部分",
        tags: ["vegan"],
      },
      { id: "milk", ratio: 1.2, note: "加黄油增稠" },
    ],
    cookingAdjustments: {
      cashew_cream: { heat: -1, time: 0, seasoning: "提前浸泡腰果打成浆" },
      coconut_milk: { heat: 0, time: 0, seasoning: "冷藏后取上层奶油状部分" },
      milk: { heat: 0, time: 5, seasoning: "加10%黄油增加浓稠度" },
    },
  },
  butter: {
    alternatives: [
      { id: "coconut_oil", ratio: 0.9, note: "烘焙适用", tags: ["vegan"] },
      { id: "olive_oil", ratio: 0.75, note: " savory dishes", tags: ["vegan"] },
    ],
    cookingAdjustments: {
      coconut_oil: { heat: 0, time: 0, seasoning: "冷藏固态时使用" },
      olive_oil: { heat: -1, time: 0, seasoning: "避免高温煎炸" },
    },
  },

  // 蔬菜替代
  tomato: {
    alternatives: [
      { id: "ketchup", ratio: 0.3, note: "调味用，减少糖" },
      { id: "carrot", ratio: 1.5, note: "增加甜味和色泽" },
    ],
    cookingAdjustments: {
      ketchup: { heat: 0, time: -5, seasoning: "减少其他糖分" },
      carrot: { heat: 0, time: 10, seasoning: "切丝或打泥增加甜味" },
    },
  },
  onion: {
    alternatives: [
      { id: "scallion", ratio: 3, note: "用量增加，香味较淡" },
      { id: "garlic", ratio: 0.5, note: "风味更浓烈" },
    ],
    cookingAdjustments: {
      scallion: { heat: 0, time: -2, seasoning: "后放保持香味" },
      garlic: { heat: -1, time: -1, seasoning: "减少用量避免过辣" },
    },
  },

  // 调味料替代
  soy_sauce: {
    alternatives: [
      { id: "salt", ratio: 0.3, note: "仅咸味，无酱香" },
      {
        id: "coconut_aminos",
        ratio: 1.0,
        note: "低钠，微甜",
        tags: ["soy-free"],
      },
    ],
    cookingAdjustments: {
      salt: { heat: 0, time: 0, seasoning: "加少量糖平衡，用香菇提鲜" },
      coconut_aminos: { heat: 0, time: 0, seasoning: "本身较甜，减少糖量" },
    },
  },
  oyster_sauce: {
    alternatives: [
      { id: "soy_sauce", ratio: 1.0, note: "加少量糖" },
      { id: "mushroom_sauce", ratio: 1.0, note: "素食蚝油", tags: ["vegan"] },
    ],
    cookingAdjustments: {
      soy_sauce: { heat: 0, time: 0, seasoning: "加1勺糖，少许香油" },
      mushroom_sauce: { heat: 0, time: 0, seasoning: "直接替换" },
    },
  },
};

// ==================== Store 定义 ====================
export const useIngredientSubstitutionStore = defineStore(
  "ingredientSubstitution",
  () => {
    // ========== State ==========
    const substitutionHistory = ref([]);
    const userAllergens = ref([]);
    const userDietPreference = ref("none"); // none, vegan, vegetarian, pescatarian
    const substitutionPreferences = ref({});

    // ========== Getters ==========

    /**
     * 计算两个食材的风味相似度（余弦相似度）
     */
    const calculateFlavorSimilarity = computed(() => {
      return (ingredient1, ingredient2) => {
        const profile1 = FLAVOR_PROFILES[ingredient1];
        const profile2 = FLAVOR_PROFILES[ingredient2];

        if (!profile1 || !profile2) return 0;

        const keys = new Set([
          ...Object.keys(profile1),
          ...Object.keys(profile2),
        ]);
        let dotProduct = 0;
        let norm1 = 0;
        let norm2 = 0;

        keys.forEach((key) => {
          const v1 = profile1[key] || 0;
          const v2 = profile2[key] || 0;
          dotProduct += v1 * v2;
          norm1 += v1 * v1;
          norm2 += v2 * v2;
        });

        if (norm1 === 0 || norm2 === 0) return 0;
        return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
      };
    });

    /**
     * 计算质地匹配度
     */
    const calculateTextureMatch = computed(() => {
      return (ingredient1, ingredient2) => {
        const profile1 = TEXTURE_PROFILES[ingredient1];
        const profile2 = TEXTURE_PROFILES[ingredient2];

        if (!profile1 || !profile2) return 0;

        const keys = Object.keys(profile1);
        let totalDiff = 0;

        keys.forEach((key) => {
          const v1 = profile1[key] || 0;
          const v2 = profile2[key] || 0;
          totalDiff += Math.abs(v1 - v2);
        });

        // 转换为相似度分数（0-100）
        const maxDiff = keys.length * 100;
        return 100 - (totalDiff / maxDiff) * 100;
      };
    });

    /**
     * 获取可获得性评分
     */
    const getAvailabilityScore = computed(() => {
      return (ingredient) => {
        return AVAILABILITY_SCORES[ingredient] || 50;
      };
    });

    /**
     * 检查是否含有用户过敏原
     */
    const containsAllergen = computed(() => {
      return (ingredient) => {
        const allergens = ALLERGEN_INFO[ingredient] || [];
        return allergens.some((a) => userAllergens.value.includes(a));
      };
    });

    /**
     * 检查是否符合饮食偏好
     */
    const matchesDietPreference = computed(() => {
      return (ingredient) => {
        if (userDietPreference.value === "none") return true;
        if (userDietPreference.value === "vegan") {
          return (
            DIET_TYPES.vegan.includes(ingredient) ||
            !ALLERGEN_INFO[ingredient]?.some((a) =>
              ["dairy", "egg", "meat"].includes(a),
            )
          );
        }
        if (userDietPreference.value === "vegetarian") {
          return (
            DIET_TYPES.vegetarian.includes(ingredient) ||
            DIET_TYPES.vegan.includes(ingredient) ||
            !ALLERGEN_INFO[ingredient]?.includes("meat")
          );
        }
        if (userDietPreference.value === "pescatarian") {
          return (
            DIET_TYPES.pescatarian.includes(ingredient) ||
            DIET_TYPES.vegetarian.includes(ingredient) ||
            DIET_TYPES.vegan.includes(ingredient) ||
            !ALLERGEN_INFO[ingredient]?.some((a) => ["meat"].includes(a))
          );
        }
        return true;
      };
    });

    // ========== Actions ==========

    /**
     * 获取食材的替代方案
     * @param {string} ingredientId - 食材ID
     * @param {Object} options - 选项
     * @returns {Array} 替代方案列表
     */
    function getSubstitutionOptions(ingredientId, options = {}) {
      const {
        includePlantBased = true,
        allergenFriendly = true,
        maxResults = 5,
        considerAvailability = true,
      } = options;

      const rules = SUBSTITUTION_RULES[ingredientId];
      if (!rules) {
        // 如果没有预设规则，使用算法计算
        return findAlternativesByAlgorithm(ingredientId, maxResults);
      }

      const alternatives = [];

      for (const alt of rules.alternatives) {
        // 检查过敏原
        if (allergenFriendly && containsAllergen.value(alt.id)) {
          continue;
        }

        // 检查饮食偏好
        if (!matchesDietPreference.value(alt.id)) {
          continue;
        }

        // 计算综合评分
        const flavorSim = calculateFlavorSimilarity.value(ingredientId, alt.id);
        const textureMatch = calculateTextureMatch.value(ingredientId, alt.id);
        const availability = considerAvailability
          ? getAvailabilityScore.value(alt.id) / 100
          : 1;

        // 加权综合评分
        const score =
          (flavorSim * 0.4 + textureMatch * 0.35 + availability * 25) * 0.4;

        const cookingAdjustment = rules.cookingAdjustments[alt.id];

        alternatives.push({
          id: alt.id,
          name: getIngredientName(alt.id),
          ratio: alt.ratio,
          note: alt.note,
          tags: alt.tags || [],
          scores: {
            flavor: Math.round(flavorSim * 100),
            texture: Math.round(textureMatch),
            availability: Math.round(availability * 100),
            overall: Math.round(score),
          },
          cookingAdjustment,
          allergens: ALLERGEN_INFO[alt.id] || [],
        });
      }

      // 按综合评分排序
      alternatives.sort((a, b) => b.scores.overall - a.scores.overall);

      return alternatives.slice(0, maxResults);
    }

    /**
     * 使用算法查找替代方案（无预设规则时）
     */
    function findAlternativesByAlgorithm(ingredientId, maxResults = 5) {
      const sourceFlavor = FLAVOR_PROFILES[ingredientId];
      const sourceTexture = TEXTURE_PROFILES[ingredientId];

      if (!sourceFlavor || !sourceTexture) return [];

      const candidates = [];

      // 遍历所有食材
      const allIds = new Set([
        ...Object.keys(FLAVOR_PROFILES),
        ...Object.keys(TEXTURE_PROFILES),
      ]);

      for (const candidateId of allIds) {
        if (candidateId === ingredientId) continue;
        if (containsAllergen.value(candidateId)) continue;
        if (!matchesDietPreference.value(candidateId)) continue;

        const flavorSim = calculateFlavorSimilarity.value(
          ingredientId,
          candidateId,
        );
        const textureMatch = calculateTextureMatch.value(
          ingredientId,
          candidateId,
        );
        const availability = getAvailabilityScore.value(candidateId) / 100;

        // 只保留相似度较高的
        if (flavorSim < 0.3 && textureMatch < 50) continue;

        const score = flavorSim * 40 + textureMatch * 0.35 + availability * 25;

        candidates.push({
          id: candidateId,
          name: getIngredientName(candidateId),
          ratio: 1.0,
          note: generateNote(flavorSim, textureMatch),
          scores: {
            flavor: Math.round(flavorSim * 100),
            texture: Math.round(textureMatch),
            availability: Math.round(availability * 100),
            overall: Math.round(score),
          },
          cookingAdjustment: generateCookingAdjustment(flavorSim, textureMatch),
          allergens: ALLERGEN_INFO[candidateId] || [],
        });
      }

      candidates.sort((a, b) => b.scores.overall - a.scores.overall);
      return candidates.slice(0, maxResults);
    }

    /**
     * 生成替代说明
     */
    function generateNote(flavorSim, textureMatch) {
      if (flavorSim > 0.7 && textureMatch > 70) {
        return "风味和质地都非常接近";
      } else if (flavorSim > 0.7) {
        return "风味相似，质地略有不同";
      } else if (textureMatch > 70) {
        return "质地相似，风味需调整调味";
      } else {
        return "可作为功能替代，需大幅调整调味";
      }
    }

    /**
     * 生成烹饪调整建议
     */
    function generateCookingAdjustment(flavorSim, textureMatch) {
      const adjustments = {
        heat: 0,
        time: 0,
        seasoning: "",
      };

      if (flavorSim < 0.5) {
        adjustments.seasoning = "建议增加调味料提升风味";
      }
      if (textureMatch < 50) {
        adjustments.time = 10;
        adjustments.seasoning += "；注意调整烹饪时间以达到理想质地";
      }

      return adjustments;
    }

    /**
     * 获取食材名称
     */
    function getIngredientName(id) {
      const nameMap = {
        pork: "猪肉",
        beef: "牛肉",
        chicken: "鸡肉",
        duck: "鸭肉",
        minced_pork: "肉馅",
        ribs: "排骨",
        bacon: "培根",
        ham: "火腿",
        fish: "鱼",
        shrimp: "虾",
        crab: "螃蟹",
        squid: "鱿鱼",
        scallop: "扇贝",
        clam: "花蛤",
        salmon: "三文鱼",
        tuna: "金枪鱼",
        tomato: "西红柿",
        potato: "土豆",
        carrot: "胡萝卜",
        cucumber: "黄瓜",
        eggplant: "茄子",
        cabbage: "白菜",
        spinach: "菠菜",
        onion: "洋葱",
        scallion: "葱",
        garlic: "大蒜",
        egg: "鸡蛋",
        milk: "牛奶",
        yogurt: "酸奶",
        cheese: "奶酪",
        butter: "黄油",
        cream: "淡奶油",
        tofu: "豆腐",
        quail_egg: "鹌鹑蛋",
        rice: "米饭",
        noodles: "面条",
        bread: "面包",
        flour: "面粉",
        pasta: "意大利面",
        rice_noodle: "米粉",
        dumpling_wrapper: "饺子皮",
        corn: "玉米",
        sweet_potato: "红薯",
        tofu_firm: "老豆腐",
        tempeh: "天贝",
        seitan: "面筋",
        mushroom_king: "杏鲍菇",
        jackfruit: "菠萝蜜",
        lentils: "小扁豆",
        chickpeas: "鹰嘴豆",
        cashew_cream: "腰果奶油",
        coconut_milk: "椰奶",
        oat_milk: "燕麦奶",
        almond_milk: "杏仁奶",
        soy_sauce: "生抽",
        oyster_sauce: "蚝油",
        vinegar: "醋",
        cooking_wine: "料酒",
        sugar: "白糖",
        salt: "盐",
        pepper: "胡椒粉",
        chili: "辣椒",
        ketchup: "番茄酱",
        sesame_oil: "香油",
      };
      return nameMap[id] || id;
    }

    /**
     * 记录替代历史
     */
    function recordSubstitution(originalId, substituteId, recipeId = null) {
      const record = {
        id: `sub_${Date.now()}`,
        originalId,
        originalName: getIngredientName(originalId),
        substituteId,
        substituteName: getIngredientName(substituteId),
        recipeId,
        timestamp: Date.now(),
        accepted: true,
      };

      substitutionHistory.value.unshift(record);

      // 只保留最近100条
      if (substitutionHistory.value.length > 100) {
        substitutionHistory.value = substitutionHistory.value.slice(0, 100);
      }

      // 更新偏好
      updateSubstitutionPreference(originalId, substituteId);

      return record;
    }

    /**
     * 更新替代偏好
     */
    function updateSubstitutionPreference(originalId, substituteId) {
      if (!substitutionPreferences.value[originalId]) {
        substitutionPreferences.value[originalId] = {};
      }

      const pref = substitutionPreferences.value[originalId];
      pref[substituteId] = (pref[substituteId] || 0) + 1;
    }

    /**
     * 设置用户过敏原
     */
    function setUserAllergens(allergens) {
      userAllergens.value = allergens;
    }

    /**
     * 设置饮食偏好
     */
    function setDietPreference(preference) {
      userDietPreference.value = preference;
    }

    /**
     * 获取烹饪参数调整指南
     */
    function getCookingAdjustmentGuide(originalId, substituteId) {
      const rules = SUBSTITUTION_RULES[originalId];
      if (rules && rules.cookingAdjustments[substituteId]) {
        return rules.cookingAdjustments[substituteId];
      }

      // 动态生成
      const flavorSim = calculateFlavorSimilarity.value(
        originalId,
        substituteId,
      );
      const textureMatch = calculateTextureMatch.value(
        originalId,
        substituteId,
      );

      return generateCookingAdjustment(flavorSim, textureMatch);
    }

    /**
     * 批量获取替代方案（用于菜谱）
     */
    function getSubstitutionsForRecipe(missingIngredients, options = {}) {
      const results = {};

      for (const ingredient of missingIngredients) {
        const id = typeof ingredient === "string" ? ingredient : ingredient.id;
        results[id] = getSubstitutionOptions(id, options);
      }

      return results;
    }

    /**
     * 计算替代后的食材用量
     */
    function calculateSubstituteQuantity(
      originalQty,
      originalId,
      substituteId,
    ) {
      const rules = SUBSTITUTION_RULES[originalId];
      let ratio = 1;

      if (rules) {
        const alt = rules.alternatives.find((a) => a.id === substituteId);
        if (alt) {
          ratio = alt.ratio;
        }
      }

      return Math.round(originalQty * ratio);
    }

    return {
      // state
      substitutionHistory,
      userAllergens,
      userDietPreference,
      substitutionPreferences,

      // getters
      calculateFlavorSimilarity,
      calculateTextureMatch,
      getAvailabilityScore,
      containsAllergen,
      matchesDietPreference,

      // actions
      getSubstitutionOptions,
      findAlternativesByAlgorithm,
      recordSubstitution,
      setUserAllergens,
      setDietPreference,
      getCookingAdjustmentGuide,
      getSubstitutionsForRecipe,
      calculateSubstituteQuantity,
      getIngredientName,
    };
  },
);
