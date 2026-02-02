import { ref, computed } from "vue";
import { defineStore } from "pinia";

/**
 * 食谱结果 Store
 * 用于临时存储AI生成的食谱结果（不持久化）
 */
export const useRecipesStore = defineStore("recipes", () => {
  // ========== State ==========
  const recipes = ref([]);
  const isLoading = ref(false);
  const error = ref(null);
  const filterTag = ref("all"); // all | quick | home | creative
  const loadingText = ref("正在准备...");
  const loadingProgress = ref(0);

  // ========== Getters ==========
  const hasRecipes = computed(() => recipes.value.length > 0);

  const filteredRecipes = computed(() => {
    if (filterTag.value === "all") return recipes.value;
    return recipes.value.filter((r) => r.tags.includes(filterTag.value));
  });

  const recipeCount = computed(() => filteredRecipes.value.length);

  // ========== Actions ==========

  /**
   * 设置生成的食谱
   * @param {Array} newRecipes - 新食谱列表
   */
  function setRecipes(newRecipes) {
    recipes.value = newRecipes;
    isLoading.value = false;
    loadingProgress.value = 100;
  }

  /**
   * 清空食谱结果
   */
  function clearRecipes() {
    recipes.value = [];
    error.value = null;
    loadingText.value = "正在准备...";
    loadingProgress.value = 0;
  }

  /**
   * 设置加载状态
   * @param {boolean} loading - 是否加载中
   */
  function setLoading(loading) {
    isLoading.value = loading;
    if (!loading) {
      loadingProgress.value = 0;
    }
  }

  /**
   * 设置加载文字
   * @param {string} text - 加载文字
   */
  function setLoadingText(text) {
    loadingText.value = text;
  }

  /**
   * 设置加载进度
   * @param {number} progress - 进度值 0-100
   */
  function setLoadingProgress(progress) {
    loadingProgress.value = Math.min(100, Math.max(0, progress));
  }

  /**
   * 设置错误信息
   * @param {string|null} err - 错误信息
   */
  function setError(err) {
    error.value = err;
    isLoading.value = false;
    loadingProgress.value = 0;
  }

  /**
   * 设置筛选标签
   * @param {string} tag - 标签值
   */
  function setFilterTag(tag) {
    filterTag.value = tag;
  }

  return {
    // state
    recipes,
    isLoading,
    error,
    filterTag,
    loadingText,
    loadingProgress,
    // getters
    hasRecipes,
    filteredRecipes,
    recipeCount,
    // actions
    setRecipes,
    clearRecipes,
    setLoading,
    setLoadingText,
    setLoadingProgress,
    setError,
    setFilterTag,
  };
});
