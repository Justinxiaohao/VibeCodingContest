import { ref, computed, watch } from "vue";
import { defineStore } from "pinia";

// LocalStorage keys
const FAVORITES_KEY = "fridge-chef-favorites";
const TRIED_KEY = "fridge-chef-tried";
const REVIEWS_KEY = "fridge-chef-reviews";
const HISTORY_KEY = "fridge-chef-browsing-history";

/**
 * 菜谱收藏与管理 Store
 * 用于管理收藏、已尝试、评分评价、浏览历史等功能
 */
export const useRecipeCollectionStore = defineStore("recipeCollection", () => {
  // ========== State ==========

  // 收藏夹
  const favorites = ref([]);

  // 已尝试的菜谱
  const triedRecipes = ref([]);

  // 评价记录
  const reviews = ref({});

  // 浏览历史
  const browsingHistory = ref([]);

  // ========== Getters ==========

  /**
   * 获取收藏数量
   */
  const favoritesCount = computed(() => favorites.value.length);

  /**
   * 获取已尝试数量
   */
  const triedCount = computed(() => triedRecipes.value.length);

  /**
   * 获取最近浏览历史（最近20条）
   */
  const recentHistory = computed(() => browsingHistory.value.slice(0, 20));

  /**
   * 获取历史记录数量
   */
  const historyCount = computed(() => browsingHistory.value.length);

  /**
   * 检查菜谱是否已收藏
   */
  const isFavorite = computed(() => (recipeId) => {
    return favorites.value.some((f) => f.id === recipeId);
  });

  /**
   * 检查菜谱是否已尝试
   */
  const isTried = computed(() => (recipeId) => {
    return triedRecipes.value.some((t) => t.id === recipeId);
  });

  /**
   * 获取菜谱的评价
   */
  const getRecipeReview = computed(() => (recipeId) => {
    return reviews.value[recipeId] || null;
  });

  /**
   * 获取菜谱的平均评分
   */
  const getAverageRating = computed(() => (recipeId) => {
    const review = reviews.value[recipeId];
    return review ? review.rating : 0;
  });

  // ========== Actions ==========

  /**
   * 添加/取消收藏
   * @param {Object} recipe - 菜谱对象
   */
  function toggleFavorite(recipe) {
    const index = favorites.value.findIndex((f) => f.id === recipe.id);
    if (index >= 0) {
      // 取消收藏
      favorites.value.splice(index, 1);
    } else {
      // 添加收藏
      favorites.value.unshift({
        id: recipe.id,
        name: recipe.name,
        tags: recipe.tags,
        cuisine: recipe.cuisine,
        taste: recipe.taste,
        difficulty: recipe.difficulty,
        time: recipe.time,
        coverColor: recipe.coverColor,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
        favoritedAt: Date.now(),
      });
    }
    saveFavoritesToStorage();
    return index < 0; // 返回是否已收藏
  }

  /**
   * 从收藏夹移除
   * @param {string} recipeId - 菜谱ID
   */
  function removeFromFavorites(recipeId) {
    const index = favorites.value.findIndex((f) => f.id === recipeId);
    if (index >= 0) {
      favorites.value.splice(index, 1);
      saveFavoritesToStorage();
    }
  }

  /**
   * 标记菜谱为已尝试
   * @param {Object} recipe - 菜谱对象
   * @param {Object} attemptData - 尝试数据 { cookedAt, notes, rating }
   */
  function markAsTried(recipe, attemptData = {}) {
    const existingIndex = triedRecipes.value.findIndex(
      (t) => t.id === recipe.id,
    );

    const triedData = {
      id: recipe.id,
      name: recipe.name,
      tags: recipe.tags,
      cuisine: recipe.cuisine,
      taste: recipe.taste,
      difficulty: recipe.difficulty,
      time: recipe.time,
      coverColor: recipe.coverColor,
      ingredients: recipe.ingredients,
      steps: recipe.steps,
      triedAt: attemptData.cookedAt || Date.now(),
      notes: attemptData.notes || "",
      rating: attemptData.rating || 0,
    };

    if (existingIndex >= 0) {
      // 更新已有记录
      triedRecipes.value[existingIndex] = {
        ...triedRecipes.value[existingIndex],
        ...triedData,
        tryCount: (triedRecipes.value[existingIndex].tryCount || 1) + 1,
      };
    } else {
      // 添加新记录
      triedRecipes.value.unshift({
        ...triedData,
        tryCount: 1,
      });
    }

    saveTriedToStorage();
  }

  /**
   * 添加/更新评价
   * @param {string} recipeId - 菜谱ID
   * @param {Object} reviewData - 评价数据 { rating, comment, cookedDate }
   */
  function addReview(recipeId, reviewData) {
    reviews.value[recipeId] = {
      rating: reviewData.rating,
      comment: reviewData.comment || "",
      cookedDate:
        reviewData.cookedDate || new Date().toISOString().split("T")[0],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    saveReviewsToStorage();
  }

  /**
   * 删除评价
   * @param {string} recipeId - 菜谱ID
   */
  function removeReview(recipeId) {
    delete reviews.value[recipeId];
    saveReviewsToStorage();
  }

  /**
   * 记录浏览历史
   * @param {Object} recipe - 菜谱对象
   */
  function addToHistory(recipe) {
    // 移除已有的相同记录
    const existingIndex = browsingHistory.value.findIndex(
      (h) => h.id === recipe.id,
    );
    if (existingIndex >= 0) {
      browsingHistory.value.splice(existingIndex, 1);
    }

    // 添加到开头
    browsingHistory.value.unshift({
      id: recipe.id,
      name: recipe.name,
      tags: recipe.tags,
      cuisine: recipe.cuisine,
      taste: recipe.taste,
      difficulty: recipe.difficulty,
      time: recipe.time,
      coverColor: recipe.coverColor,
      viewedAt: Date.now(),
    });

    // 限制历史记录数量
    if (browsingHistory.value.length > 50) {
      browsingHistory.value = browsingHistory.value.slice(0, 50);
    }

    saveHistoryToStorage();
  }

  /**
   * 清空浏览历史
   */
  function clearHistory() {
    browsingHistory.value = [];
    saveHistoryToStorage();
  }

  /**
   * 从历史记录中移除单个
   * @param {string} recipeId - 菜谱ID
   */
  function removeFromHistory(recipeId) {
    const index = browsingHistory.value.findIndex((h) => h.id === recipeId);
    if (index >= 0) {
      browsingHistory.value.splice(index, 1);
      saveHistoryToStorage();
    }
  }

  /**
   * 清空所有收藏
   */
  function clearFavorites() {
    favorites.value = [];
    saveFavoritesToStorage();
  }

  /**
   * 清空所有已尝试记录
   */
  function clearTried() {
    triedRecipes.value = [];
    saveTriedToStorage();
  }

  /**
   * 导出菜谱为Markdown格式
   * @param {Object} recipe - 菜谱对象
   * @returns {string} Markdown文本
   */
  function exportAsMarkdown(recipe) {
    const review = reviews.value[recipe.id];
    const tried = triedRecipes.value.find((t) => t.id === recipe.id);

    let markdown = `# ${recipe.name}\n\n`;

    // 标签和元信息
    markdown += `**标签**: ${recipe.tags?.join(", ") || "无"}\n\n`;
    markdown += `**菜系**: ${recipe.cuisine || "中餐"} | **口味**: ${recipe.taste || "咸鲜"}\n\n`;
    markdown += `**烹饪时间**: ${recipe.time}分钟 | **难度**: ${getDifficultyText(recipe.difficulty)}\n\n`;

    // 食材清单
    markdown += `## 食材准备\n\n`;
    if (recipe.ingredients && recipe.ingredients.length > 0) {
      recipe.ingredients.forEach((ing) => {
        const status = ing.owned ? "✅" : "⬜";
        markdown += `- ${status} ${ing.name}${ing.quantity ? ` (${ing.quantity})` : ""}\n`;
      });
    }
    markdown += "\n";

    // 烹饪步骤
    markdown += `## 烹饪步骤\n\n`;
    if (recipe.steps && recipe.steps.length > 0) {
      recipe.steps.forEach((step, index) => {
        markdown += `${index + 1}. ${step}\n`;
      });
    }
    markdown += "\n";

    // 个人评价
    if (review) {
      markdown += `## 我的评价\n\n`;
      markdown += `**评分**: ${"⭐".repeat(review.rating)}\n\n`;
      markdown += `**烹饪日期**: ${review.cookedDate}\n\n`;
      if (review.comment) {
        markdown += `**评价**: ${review.comment}\n\n`;
      }
    } else if (tried) {
      markdown += `## 我的记录\n\n`;
      markdown += `**尝试次数**: ${tried.tryCount}次\n\n`;
      markdown += `**最后烹饪**: ${new Date(tried.triedAt).toLocaleDateString()}\n\n`;
    }

    markdown += `---\n\n`;
    markdown += `*由 FridgeChef AI 智能食谱生成器导出*\n`;

    return markdown;
  }

  /**
   * 导出菜谱为纯文本格式
   * @param {Object} recipe - 菜谱对象
   * @returns {string} 纯文本
   */
  function exportAsText(recipe) {
    const review = reviews.value[recipe.id];
    const tried = triedRecipes.value.find((t) => t.id === recipe.id);

    let text = `${recipe.name}\n`;
    text += `${"=".repeat(recipe.name.length)}\n\n`;

    text += `标签: ${recipe.tags?.join(", ") || "无"}\n`;
    text += `菜系: ${recipe.cuisine || "中餐"} | 口味: ${recipe.taste || "咸鲜"}\n`;
    text += `烹饪时间: ${recipe.time}分钟 | 难度: ${getDifficultyText(recipe.difficulty)}\n\n`;

    text += `【食材准备】\n`;
    if (recipe.ingredients && recipe.ingredients.length > 0) {
      recipe.ingredients.forEach((ing) => {
        const status = ing.owned ? "[已有]" : "[需购]";
        text += `- ${status} ${ing.name}${ing.quantity ? ` ${ing.quantity}` : ""}\n`;
      });
    }
    text += "\n";

    text += `【烹饪步骤】\n`;
    if (recipe.steps && recipe.steps.length > 0) {
      recipe.steps.forEach((step, index) => {
        text += `${index + 1}. ${step}\n`;
      });
    }
    text += "\n";

    if (review) {
      text += `【我的评价】\n`;
      text += `评分: ${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}\n`;
      text += `烹饪日期: ${review.cookedDate}\n`;
      if (review.comment) {
        text += `评价: ${review.comment}\n`;
      }
      text += "\n";
    }

    text += `---\n`;
    text += `由 FridgeChef AI 智能食谱生成器导出\n`;

    return text;
  }

  /**
   * 下载文件
   * @param {string} content - 文件内容
   * @param {string} filename - 文件名
   * @param {string} mimeType - MIME类型
   */
  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * 获取难度文本
   */
  function getDifficultyText(difficulty) {
    const map = {
      easy: "新手友好",
      medium: "家常菜",
      hard: "大厨级",
    };
    return map[difficulty] || difficulty;
  }

  // ========== 持久化 ==========

  function saveFavoritesToStorage() {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites.value));
    } catch (e) {
      console.error("Failed to save favorites:", e);
    }
  }

  function saveTriedToStorage() {
    try {
      localStorage.setItem(TRIED_KEY, JSON.stringify(triedRecipes.value));
    } catch (e) {
      console.error("Failed to save tried recipes:", e);
    }
  }

  function saveReviewsToStorage() {
    try {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews.value));
    } catch (e) {
      console.error("Failed to save reviews:", e);
    }
  }

  function saveHistoryToStorage() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(browsingHistory.value));
    } catch (e) {
      console.error("Failed to save history:", e);
    }
  }

  function loadFromStorage() {
    try {
      const favoritesData = localStorage.getItem(FAVORITES_KEY);
      if (favoritesData) {
        favorites.value = JSON.parse(favoritesData);
      }

      const triedData = localStorage.getItem(TRIED_KEY);
      if (triedData) {
        triedRecipes.value = JSON.parse(triedData);
      }

      const reviewsData = localStorage.getItem(REVIEWS_KEY);
      if (reviewsData) {
        reviews.value = JSON.parse(reviewsData);
      }

      const historyData = localStorage.getItem(HISTORY_KEY);
      if (historyData) {
        browsingHistory.value = JSON.parse(historyData);
      }
    } catch (e) {
      console.error("Failed to load from storage:", e);
    }
  }

  // 初始化时加载
  loadFromStorage();

  return {
    // state
    favorites,
    triedRecipes,
    reviews,
    browsingHistory,
    // getters
    favoritesCount,
    triedCount,
    recentHistory,
    isFavorite,
    isTried,
    getRecipeReview,
    getAverageRating,
    // getters
    favoritesCount,
    triedCount,
    historyCount,
    recentHistory,
    isFavorite,
    isTried,
    getRecipeReview,
    getAverageRating,
    // actions
    toggleFavorite,
    removeFromFavorites,
    markAsTried,
    addReview,
    removeReview,
    addToHistory,
    removeFromHistory,
    clearHistory,
    clearFavorites,
    clearTried,
    exportAsMarkdown,
    exportAsText,
    downloadFile,
  };
});
