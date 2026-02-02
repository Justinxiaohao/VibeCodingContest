import { ref, computed, watch } from "vue";
import { defineStore } from "pinia";

// LocalStorage key
const PREFERENCES_KEY = "fridge-chef-user-preferences";
const HISTORY_KEY = "fridge-chef-recipe-history";

/**
 * 用户偏好 Store
 * 用于存储用户的筛选偏好和食谱历史记录
 */
export const useUserPreferencesStore = defineStore("userPreferences", () => {
  // ========== State ==========
  const preferences = ref({
    cuisine: "不限",
    taste: "不限",
    timeLimit: "不限",
    difficulty: "不限",
    servings: "2-3人",
  });

  // 食谱历史记录（用于智能推荐）
  const recipeHistory = ref([]);

  // 用户喜欢的菜系统计
  const cuisineStats = ref({});
  // 用户喜欢的口味统计
  const tasteStats = ref({});
  // 用户喜欢的难度统计
  const difficultyStats = ref({});

  // ========== Getters ==========

  /**
   * 获取最偏好的菜系（前3个）
   */
  const topCuisines = computed(() => {
    return Object.entries(cuisineStats.value)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cuisine]) => cuisine);
  });

  /**
   * 获取最偏好的口味（前3个）
   */
  const topTastes = computed(() => {
    return Object.entries(tasteStats.value)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([taste]) => taste);
  });

  /**
   * 获取用户偏好的难度
   */
  const preferredDifficulty = computed(() => {
    const entries = Object.entries(difficultyStats.value);
    if (entries.length === 0) return null;
    return entries.sort((a, b) => b[1] - a[1])[0][0];
  });

  /**
   * 获取最近浏览的食谱
   */
  const recentRecipes = computed(() => {
    return recipeHistory.value.slice(0, 10);
  });

  // ========== Actions ==========

  /**
   * 更新筛选偏好
   */
  function updatePreferences(newPreferences) {
    preferences.value = { ...preferences.value, ...newPreferences };
    savePreferencesToStorage();
  }

  /**
   * 重置筛选偏好
   */
  function resetPreferences() {
    preferences.value = {
      cuisine: "不限",
      taste: "不限",
      timeLimit: "不限",
      difficulty: "不限",
      servings: "2-3人",
    };
    savePreferencesToStorage();
  }

  /**
   * 记录食谱浏览/制作历史
   * @param {Object} recipe - 食谱对象
   * @param {string} action - 动作类型：view/cook/like
   */
  function recordRecipeInteraction(recipe, action = "view") {
    const record = {
      recipeId: recipe.id,
      recipeName: recipe.name,
      cuisine: recipe.cuisine,
      taste: recipe.taste,
      difficulty: recipe.difficulty,
      tags: recipe.tags,
      action,
      timestamp: Date.now(),
    };

    // 添加到历史记录开头
    recipeHistory.value.unshift(record);

    // 限制历史记录数量
    if (recipeHistory.value.length > 50) {
      recipeHistory.value = recipeHistory.value.slice(0, 50);
    }

    // 更新统计
    updateStats(recipe);

    saveHistoryToStorage();
  }

  /**
   * 更新统计信息
   */
  function updateStats(recipe) {
    // 更新菜系统计
    if (recipe.cuisine) {
      cuisineStats.value[recipe.cuisine] =
        (cuisineStats.value[recipe.cuisine] || 0) + 1;
    }

    // 更新口味统计
    if (recipe.taste) {
      tasteStats.value[recipe.taste] =
        (tasteStats.value[recipe.taste] || 0) + 1;
    }

    // 更新难度统计
    if (recipe.difficulty) {
      const difficultyMap = {
        easy: "新手友好",
        medium: "中等",
        hard: "大厨级",
      };
      const difficultyLabel =
        difficultyMap[recipe.difficulty] || recipe.difficulty;
      difficultyStats.value[difficultyLabel] =
        (difficultyStats.value[difficultyLabel] || 0) + 1;
    }
  }

  /**
   * 计算食谱与历史偏好的匹配分数
   * @param {Object} recipe - 食谱对象
   * @returns {number} 匹配分数（0-100）
   */
  function calculatePreferenceMatchScore(recipe) {
    let score = 0;

    // 菜系匹配（权重：40%）
    if (recipe.cuisine && cuisineStats.value[recipe.cuisine]) {
      const rank = topCuisines.value.indexOf(recipe.cuisine);
      score += (3 - Math.min(rank, 2)) * 13; // 最高39分
    }

    // 口味匹配（权重：35%）
    if (recipe.taste && tasteStats.value[recipe.taste]) {
      const rank = topTastes.value.indexOf(recipe.taste);
      score += (3 - Math.min(rank, 2)) * 11; // 最高33分
    }

    // 难度匹配（权重：25%）
    if (recipe.difficulty && preferredDifficulty.value) {
      const difficultyMap = {
        easy: "新手友好",
        medium: "中等",
        hard: "大厨级",
      };
      const difficultyLabel =
        difficultyMap[recipe.difficulty] || recipe.difficulty;
      if (difficultyLabel === preferredDifficulty.value) {
        score += 25;
      }
    }

    return Math.min(100, score);
  }

  /**
   * 保存偏好到 LocalStorage
   */
  function savePreferencesToStorage() {
    try {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences.value));
    } catch (e) {
      console.error("Failed to save preferences:", e);
    }
  }

  /**
   * 保存历史记录到 LocalStorage
   */
  function saveHistoryToStorage() {
    try {
      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify({
          history: recipeHistory.value,
          cuisineStats: cuisineStats.value,
          tasteStats: tasteStats.value,
          difficultyStats: difficultyStats.value,
        }),
      );
    } catch (e) {
      console.error("Failed to save history:", e);
    }
  }

  /**
   * 从 LocalStorage 加载
   */
  function loadFromStorage() {
    try {
      // 加载偏好
      const prefs = localStorage.getItem(PREFERENCES_KEY);
      if (prefs) {
        preferences.value = { ...preferences.value, ...JSON.parse(prefs) };
      }

      // 加载历史记录
      const history = localStorage.getItem(HISTORY_KEY);
      if (history) {
        const data = JSON.parse(history);
        recipeHistory.value = data.history || [];
        cuisineStats.value = data.cuisineStats || {};
        tasteStats.value = data.tasteStats || {};
        difficultyStats.value = data.difficultyStats || {};
      }
    } catch (e) {
      console.error("Failed to load from storage:", e);
    }
  }

  /**
   * 清除所有历史记录
   */
  function clearHistory() {
    recipeHistory.value = [];
    cuisineStats.value = {};
    tasteStats.value = {};
    difficultyStats.value = {};
    saveHistoryToStorage();
  }

  // 初始化时加载
  loadFromStorage();

  return {
    // state
    preferences,
    recipeHistory,
    cuisineStats,
    tasteStats,
    difficultyStats,
    // getters
    topCuisines,
    topTastes,
    preferredDifficulty,
    recentRecipes,
    // actions
    updatePreferences,
    resetPreferences,
    recordRecipeInteraction,
    calculatePreferenceMatchScore,
    clearHistory,
    loadFromStorage,
  };
});
