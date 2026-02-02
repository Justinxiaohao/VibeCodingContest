import { ref, computed } from "vue";
import {
  generateRecipes as callGenerateRecipes,
  getErrorMessage,
} from "@/services/ai";
import { useRecipesStore } from "@/stores/recipes.js";

/**
 * AI食谱生成器 Composable
 * 使用阿里云百炼 API 生成智能食谱
 * @returns {Object} { recipes, loading, error, loadingText, generate, cancel, retry, reset }
 */
export function useRecipeGenerator() {
  // 状态
  const recipes = ref([]);
  const loading = ref(false);
  const error = ref(null);
  const loadingText = ref("正在准备...");
  const progress = ref(0);

  // 用于取消请求的控制器
  let abortController = null;
  // 用于轮播 loading 文字的定时器
  let textInterval = null;

  /**
   * Loading 文字列表 - 更丰富的动画阶段
   */
  const loadingStages = [
    { text: "正在检查冰箱食材...", progress: 5, icon: "🥗" },
    { text: "正在分析食材新鲜度...", progress: 12, icon: "📊" },
    { text: "正在识别最佳搭配组合...", progress: 20, icon: "🔍" },
    { text: "正在查询当季食材数据库...", progress: 28, icon: "🌱" },
    { text: "正在评估营养配比...", progress: 35, icon: "⚖️" },
    { text: "正在构思创意菜品...", progress: 42, icon: "💡" },
    { text: "正在计算烹饪时间...", progress: 50, icon: "⏱️" },
    { text: "正在评估难度等级...", progress: 58, icon: "📈" },
    { text: "正在优化烹饪步骤...", progress: 65, icon: "📝" },
    { text: "正在生成食材清单...", progress: 72, icon: "📋" },
    { text: "AI 大厨正在精心烹制...", progress: 80, icon: "👨‍🍳" },
    { text: "正在进行最终调味...", progress: 88, icon: "🧂" },
    { text: "正在摆盘呈现...", progress: 95, icon: "🍽️" },
    { text: "美味即将出炉...", progress: 98, icon: "✨" },
  ];

  /**
   * 开始 loading 文字动画 - 优化版
   */
  const startLoadingAnimation = () => {
    let index = 0;
    loadingText.value = loadingStages[0].text;
    progress.value = loadingStages[0].progress;

    textInterval = setInterval(() => {
      index = (index + 1) % loadingStages.length;
      loadingText.value = loadingStages[index].text;
      // 使用预设进度值，更平滑
      progress.value = loadingStages[index].progress;
    }, 1800);
  };

  /**
   * 停止 loading 文字动画
   */
  const stopLoadingAnimation = () => {
    if (textInterval) {
      clearInterval(textInterval);
      textInterval = null;
    }
    progress.value = 100;
  };

  /**
   * 生成食谱
   * @param {Array} ingredients - 用户选择的食材列表 [{name, quantity, unit}, ...]
   * @param {Object} preferences - 用户偏好 {cuisine, taste, timeLimit, difficulty, servings}
   * @returns {Promise<boolean>} 是否成功
   */
  const generate = async (ingredients, preferences = {}) => {
    // 验证输入
    if (!ingredients || ingredients.length === 0) {
      error.value = "请先添加食材";
      return false;
    }

    // 重置状态
    loading.value = true;
    error.value = null;
    recipes.value = [];
    abortController = new AbortController();

    // 开始动画
    startLoadingAnimation();

    // 同步更新 store 的加载状态
    const recipesStore = useRecipesStore();
    recipesStore.setLoading(true);
    recipesStore.setLoadingProgress(5);

    try {
      // 格式化食材数据，确保与 API 期望的格式一致
      const formattedIngredients = ingredients.map((ing) => ({
        name: ing.name,
        quantity: ing.quantity || 1,
        unit: ing.unit || "个",
      }));

      recipesStore.setLoadingProgress(15);
      recipesStore.setLoadingText("正在分析食材搭配可能性...");

      // 调用 AI 服务
      const result = await callGenerateRecipes(
        formattedIngredients,
        preferences,
        abortController.signal,
        3, // 重试次数
      );

      recipesStore.setLoadingProgress(90);
      recipesStore.setLoadingText("正在生成最终食谱...");

      // 转换数据格式以兼容现有组件
      recipes.value = result.map((recipe, index) => ({
        id: `recipe_${Date.now()}_${index}`,
        name: recipe.name,
        tags: recipe.tags,
        time: parseInt(recipe.time) || 20,
        difficulty: mapDifficulty(recipe.difficulty),
        coverColor: getCoverColor(index),
        ingredients: recipe.ingredients.map((ing) => ({
          name: ing.name,
          required: true,
          owned: ing.status === "have",
          quantity: ing.quantity,
          isMain: ing.status === "have",
        })),
        steps: recipe.steps,
        matchScore: recipe.matchScore || recipe.matchRate || 80,
        usedIngredients: recipe.usedIngredients || [],
        missingImportant: recipe.missingImportant || 0,
        cuisine: recipe.cuisine || "中餐",
        taste: recipe.taste || "咸鲜",
      }));

      recipesStore.setLoadingProgress(100);
      recipesStore.setLoadingText("完成！");

      return true;
    } catch (err) {
      // 处理取消错误
      if (
        err.message === "REQUEST_CANCELLED" ||
        abortController?.signal?.aborted
      ) {
        error.value = "已取消生成";
      } else {
        error.value = getErrorMessage(err);
      }
      console.error("Recipe generation error:", err);
      recipesStore.setLoading(false);
      recipesStore.setLoadingProgress(0);
      return false;
    } finally {
      loading.value = false;
      stopLoadingAnimation();
      abortController = null;
    }
  };

  /**
   * 取消生成
   */
  const cancel = () => {
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
    if (textInterval) {
      clearInterval(textInterval);
      textInterval = null;
    }
    loading.value = false;
    progress.value = 0;
  };

  /**
   * 重试生成
   * @param {Array} ingredients - 食材列表
   * @param {Object} preferences - 用户偏好
   * @returns {Promise<boolean>}
   */
  const retry = async (ingredients, preferences) => {
    return generate(ingredients, preferences);
  };

  /**
   * 重置状态
   */
  const reset = () => {
    recipes.value = [];
    error.value = null;
    loading.value = false;
    progress.value = 0;
    loadingText.value = "正在准备...";
    cancel();
  };

  /**
   * 映射难度等级
   * @param {string} difficulty - AI 返回的难度
   * @returns {string} 标准化的难度
   */
  function mapDifficulty(difficulty) {
    const difficultyMap = {
      新手友好: "easy",
      简单: "easy",
      中等: "medium",
      家常菜: "medium",
      进阶: "hard",
      大厨级: "hard",
      困难: "hard",
      easy: "easy",
      medium: "medium",
      hard: "hard",
    };
    return difficultyMap[difficulty] || "easy";
  }

  /**
   * 获取封面颜色（循环使用）
   * @param {number} index - 索引
   * @returns {string} Tailwind 渐变类
   */
  function getCoverColor(index) {
    const colors = [
      "from-emerald-400 to-teal-300",
      "from-orange-400 to-amber-300",
      "from-blue-400 to-cyan-300",
      "from-purple-400 to-pink-300",
      "from-red-400 to-rose-300",
      "from-yellow-400 to-orange-300",
    ];
    return colors[index % colors.length];
  }

  return {
    // 状态（使用 computed 包装以保持响应式）
    recipes: computed(() => recipes.value),
    loading: computed(() => loading.value),
    error: computed(() => error.value),
    loadingText: computed(() => loadingText.value),
    progress: computed(() => progress.value),

    // 方法
    generate,
    cancel,
    retry,
    reset,
  };
}

/**
 * 模拟生成器（用于测试或离线模式）
 * @returns {Object} 模拟的生成器方法
 */
export function useMockRecipeGenerator() {
  const { generate, ...rest } = useRecipeGenerator();

  const mockGenerate = async (ingredients, preferences = {}) => {
    // 模拟延迟
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // 返回模拟数据
    rest.recipes.value = [
      {
        id: "mock_1",
        name: "西红柿炒鸡蛋",
        tags: ["快手菜", "家常菜"],
        time: 15,
        difficulty: "easy",
        coverColor: "from-red-400 to-orange-300",
        ingredients: [
          {
            name: "鸡蛋",
            required: true,
            owned: true,
            quantity: "3个",
            isMain: true,
          },
          {
            name: "西红柿",
            required: true,
            owned: true,
            quantity: "2个",
            isMain: true,
          },
          {
            name: "葱花",
            required: false,
            owned: false,
            quantity: "少许",
            isMain: false,
          },
        ],
        steps: [
          "西红柿洗净切块，鸡蛋打散加少许盐搅匀",
          "热锅倒油，倒入蛋液炒至凝固盛出",
          "锅中留底油，放入西红柿翻炒出汁",
          "倒入炒好的鸡蛋，加糖调味，撒葱花出锅",
        ],
        matchScore: 95,
        usedIngredients: ["鸡蛋", "西红柿"],
        missingImportant: 0,
      },
      {
        id: "mock_2",
        name: "西红柿蛋花汤",
        tags: ["快手菜", "汤羹"],
        time: 10,
        difficulty: "easy",
        coverColor: "from-red-300 to-pink-200",
        ingredients: [
          {
            name: "鸡蛋",
            required: true,
            owned: true,
            quantity: "2个",
            isMain: true,
          },
          {
            name: "西红柿",
            required: true,
            owned: true,
            quantity: "1个",
            isMain: true,
          },
          {
            name: "香菜",
            required: false,
            owned: false,
            quantity: "少许",
            isMain: false,
          },
        ],
        steps: [
          "西红柿切块，水烧开后放入煮3分钟",
          "缓缓倒入打散的蛋液，用筷子搅散成蛋花",
          "加盐调味，撒香菜，淋香油即可",
        ],
        matchScore: 85,
        usedIngredients: ["鸡蛋", "西红柿"],
        missingImportant: 0,
      },
      {
        id: "mock_3",
        name: "创意蔬菜炒饭",
        tags: ["创意菜", "主食"],
        time: 20,
        difficulty: "easy",
        coverColor: "from-amber-400 to-yellow-300",
        ingredients: [
          {
            name: "鸡蛋",
            required: true,
            owned: true,
            quantity: "2个",
            isMain: true,
          },
          {
            name: "米饭",
            required: true,
            owned: false,
            quantity: "1碗",
            isMain: false,
          },
          {
            name: "葱花",
            required: false,
            owned: false,
            quantity: "适量",
            isMain: false,
          },
        ],
        steps: [
          "鸡蛋打散，米饭提前打散备用",
          "热锅倒油，先炒鸡蛋至半熟盛出",
          "倒入米饭大火快炒，加入鸡蛋翻炒均匀",
          "加盐调味，撒葱花出锅",
        ],
        matchScore: 60,
        usedIngredients: ["鸡蛋"],
        missingImportant: 1,
      },
    ];

    return true;
  };

  return {
    ...rest,
    generate: mockGenerate,
  };
}
