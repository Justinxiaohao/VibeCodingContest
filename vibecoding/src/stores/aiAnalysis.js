import { ref, computed } from "vue";
import { defineStore } from "pinia";
import {
  analyzeNutrition,
  analyzeNutritionBatch,
  FITNESS_GOALS,
  getFitnessRecommendations,
  calculateNutritionRatio,
} from "@/services/nutritionAnalysis.js";
import {
  getRecipeSeasonalTags,
  calculateRecipeCost,
  getNextDayRecommendations,
  getPriceTrendData,
  getBudgetOptimizationTips,
  getLocalSeasonalRecommendations,
  getLeftoverIngredientsWithExpiry,
} from "@/services/seasonalPriceService.js";
import {
  detectAllergens,
  getUserAllergenProfile,
  getAllergenRiskLevel,
  generateAllergenWarning,
} from "@/services/allergenService.js";
import { useIngredientsStore } from "./ingredients.js";
import { useRecipesStore } from "./recipes.js";

/**
 * AI 分析结果 Store
 * 整合营养分析、季节价格、过敏原检测等AI功能
 */

export const useAIAnalysisStore = defineStore("aiAnalysis", () => {
  // ========== State ==========
  const nutritionData = ref({}); // 菜谱ID -> 营养数据
  const analysisLoading = ref(false);
  const userFitnessGoal = ref(FITNESS_GOALS.BALANCED);
  const userAllergens = ref([]);
  const seasonalTags = ref({}); // 菜谱ID -> 季节标签
  const recipeCosts = ref({}); // 菜谱ID -> 成本数据
  const allergenWarnings = ref({}); // 菜谱ID -> 过敏原警告

  // ========== Getters ==========

  /**
   * 获取菜谱的营养分析
   */
  const getNutritionAnalysis = computed(() => {
    return (recipeId) => nutritionData.value[recipeId] || null;
  });

  /**
   * 获取菜谱的健身目标推荐
   */
  const getFitnessRecommendation = computed(() => {
    return (recipeId) => {
      const nutrition = nutritionData.value[recipeId];
      if (!nutrition) return null;
      return getFitnessRecommendations(nutrition, userFitnessGoal.value);
    };
  });

  /**
   * 获取营养占比数据（用于环形图）
   */
  const getNutritionRatio = computed(() => {
    return (recipeId) => {
      const nutrition = nutritionData.value[recipeId];
      if (!nutrition) return { protein: 33, carbs: 33, fat: 34 };
      return calculateNutritionRatio(nutrition);
    };
  });

  /**
   * 获取菜谱的季节标签
   */
  const getSeasonalTags = computed(() => {
    return (recipeId) => seasonalTags.value[recipeId] || [];
  });

  /**
   * 获取菜谱成本估算
   */
  const getRecipeCost = computed(() => {
    return (recipeId) =>
      recipeCosts.value[recipeId] || { total: 0, perServing: 0 };
  });

  /**
   * 获取过敏原警告
   */
  const getAllergenWarning = computed(() => {
    return (recipeId) => allergenWarnings.value[recipeId] || null;
  });

  /**
   * 检查菜谱是否安全（无过敏原）
   */
  const isRecipeSafe = computed(() => {
    return (recipeId) => {
      const warning = allergenWarnings.value[recipeId];
      return !warning || warning.severity !== "high";
    };
  });

  // ========== Actions ==========

  /**
   * 初始化用户偏好
   */
  function initializeUserPreferences() {
    userAllergens.value = getUserAllergenProfile();
  }

  /**
   * 设置健身目标
   */
  function setFitnessGoal(goal) {
    userFitnessGoal.value = goal;
  }

  /**
   * 设置用户过敏原
   */
  function setUserAllergens(allergens) {
    userAllergens.value = allergens;
  }

  /**
   * 分析单个菜谱的营养
   */
  async function analyzeRecipeNutrition(recipe) {
    try {
      const result = await analyzeNutrition(recipe);
      nutritionData.value[recipe.id] = result;
      return result;
    } catch (error) {
      console.error("营养分析失败:", error);
      return null;
    }
  }

  /**
   * 批量分析菜谱营养
   */
  async function analyzeRecipesBatch(recipes) {
    analysisLoading.value = true;
    try {
      const results = await analyzeNutritionBatch(recipes);
      nutritionData.value = { ...nutritionData.value, ...results };
      return results;
    } catch (error) {
      console.error("批量营养分析失败:", error);
      return {};
    } finally {
      analysisLoading.value = false;
    }
  }

  /**
   * 分析菜谱的季节性和价格
   */
  function analyzeRecipeSeasonal(recipe) {
    const tags = getRecipeSeasonalTags(recipe);
    const cost = calculateRecipeCost(recipe);

    seasonalTags.value[recipe.id] = tags;
    recipeCosts.value[recipe.id] = cost;

    return { tags, cost };
  }

  /**
   * 批量分析菜谱季节性和价格
   */
  function analyzeRecipesSeasonal(recipes) {
    for (const recipe of recipes) {
      analyzeRecipeSeasonal(recipe);
    }
  }

  /**
   * 检测菜谱过敏原
   */
  function analyzeRecipeAllergens(recipe) {
    const detected = detectAllergens(recipe, userAllergens.value);
    const riskLevel = getAllergenRiskLevel(recipe, userAllergens.value);
    const warning = generateAllergenWarning(detected);

    if (warning) {
      allergenWarnings.value[recipe.id] = {
        ...warning,
        detected,
        riskLevel,
      };
    }

    return { detected, riskLevel, warning };
  }

  /**
   * 批量检测过敏原
   */
  function analyzeRecipesAllergens(recipes) {
    for (const recipe of recipes) {
      analyzeRecipeAllergens(recipe);
    }
  }

  /**
   * 获取次日连贯性推荐
   */
  function getNextDayRecommendation(currentRecipe) {
    const ingredientsStore = useIngredientsStore();
    const availableIngredients = ingredientsStore.selected;

    return getNextDayRecommendations(currentRecipe, availableIngredients);
  }

  /**
   * 获取食材价格趋势数据
   */
  function getIngredientPriceTrend(ingredientName, days = 7) {
    return getPriceTrendData(ingredientName, days);
  }

  /**
   * 完整分析菜谱（营养+季节+过敏原）
   */
  async function fullAnalyzeRecipe(recipe) {
    // 并行执行分析
    const [nutrition, seasonal, allergens] = await Promise.all([
      analyzeRecipeNutrition(recipe),
      Promise.resolve(analyzeRecipeSeasonal(recipe)),
      Promise.resolve(analyzeRecipeAllergens(recipe)),
    ]);

    return {
      nutrition,
      seasonal,
      allergens,
      fitness: nutrition
        ? getFitnessRecommendations(nutrition, userFitnessGoal.value)
        : null,
    };
  }

  /**
   * 批量完整分析
   */
  async function fullAnalyzeRecipes(recipes) {
    analysisLoading.value = true;

    try {
      // 1. 分析营养（需要AI调用，较慢）
      await analyzeRecipesBatch(recipes);

      // 2. 分析季节性和价格（本地计算，快）
      analyzeRecipesSeasonal(recipes);

      // 3. 检测过敏原（本地计算，快）
      analyzeRecipesAllergens(recipes);

      return {
        nutrition: nutritionData.value,
        seasonal: seasonalTags.value,
        costs: recipeCosts.value,
        allergens: allergenWarnings.value,
      };
    } finally {
      analysisLoading.value = false;
    }
  }

  /**
   * 获取AI增强的菜谱数据（用于购物清单）
   */
  function getEnhancedRecipeForShopping(recipeId) {
    const nutrition = nutritionData.value[recipeId];
    const cost = recipeCosts.value[recipeId];
    const seasonal = seasonalTags.value[recipeId];

    return {
      nutrition,
      cost,
      seasonal,
      fitnessGoal: userFitnessGoal.value,
    };
  }

  /**
   * 获取菜谱的预算优化建议
   */
  function getBudgetTips(recipeId) {
    const recipesStore = useRecipesStore();
    const recipe = recipesStore.recipes.find((r) => r.id === recipeId);
    if (!recipe) return [];
    return getBudgetOptimizationTips(recipe);
  }

  /**
   * 获取当季本地食材推荐
   */
  function getSeasonalRecommendations(location = null) {
    return getLocalSeasonalRecommendations(location);
  }

  /**
   * 获取剩余食材清单（带保质期）
   */
  function getLeftoverWithExpiry(usedRecipes = []) {
    const ingredientsStore = useIngredientsStore();
    return getLeftoverIngredientsWithExpiry(
      ingredientsStore.selected,
      usedRecipes,
    );
  }

  /**
   * 清除分析数据
   */
  function clearAnalysis() {
    nutritionData.value = {};
    seasonalTags.value = {};
    recipeCosts.value = {};
    allergenWarnings.value = {};
  }

  // 初始化
  initializeUserPreferences();

  return {
    // state
    nutritionData,
    analysisLoading,
    userFitnessGoal,
    userAllergens,
    seasonalTags,
    recipeCosts,
    allergenWarnings,

    // getters
    getNutritionAnalysis,
    getFitnessRecommendation,
    getNutritionRatio,
    getSeasonalTags,
    getRecipeCost,
    getAllergenWarning,
    isRecipeSafe,

    // actions
    setFitnessGoal,
    setUserAllergens,
    analyzeRecipeNutrition,
    analyzeRecipesBatch,
    analyzeRecipeSeasonal,
    analyzeRecipesSeasonal,
    analyzeRecipeAllergens,
    analyzeRecipesAllergens,
    getNextDayRecommendation,
    getIngredientPriceTrend,
    fullAnalyzeRecipe,
    fullAnalyzeRecipes,
    getEnhancedRecipeForShopping,
    getBudgetTips,
    getSeasonalRecommendations,
    getLeftoverWithExpiry,
    clearAnalysis,
  };
});
