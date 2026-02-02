import { ref, computed, watch } from "vue";
import { defineStore } from "pinia";

// 食材分类数据
const INGREDIENT_CATEGORIES = [
  {
    id: "vegetables",
    name: "蔬菜",
    icon: "Carrot",
    items: [
      { id: "tomato", name: "西红柿", defaultUnit: "个", defaultQty: 2 },
      { id: "potato", name: "土豆", defaultUnit: "个", defaultQty: 2 },
      { id: "carrot", name: "胡萝卜", defaultUnit: "根", defaultQty: 1 },
      { id: "cucumber", name: "黄瓜", defaultUnit: "根", defaultQty: 1 },
      { id: "eggplant", name: "茄子", defaultUnit: "根", defaultQty: 1 },
      { id: "cabbage", name: "白菜", defaultUnit: "颗", defaultQty: 1 },
      { id: "spinach", name: "菠菜", defaultUnit: "把", defaultQty: 1 },
      { id: "onion", name: "洋葱", defaultUnit: "个", defaultQty: 1 },
      { id: "scallion", name: "葱", defaultUnit: "把", defaultQty: 1 },
      { id: "garlic", name: "大蒜", defaultUnit: "头", defaultQty: 1 },
    ],
  },
  {
    id: "meat",
    name: "肉类",
    icon: "Beef",
    items: [
      { id: "pork", name: "猪肉", defaultUnit: "g", defaultQty: 300 },
      { id: "beef", name: "牛肉", defaultUnit: "g", defaultQty: 300 },
      { id: "chicken", name: "鸡肉", defaultUnit: "g", defaultQty: 400 },
      { id: "duck", name: "鸭肉", defaultUnit: "g", defaultQty: 400 },
      { id: "minced_pork", name: "肉馅", defaultUnit: "g", defaultQty: 250 },
      { id: "ribs", name: "排骨", defaultUnit: "g", defaultQty: 400 },
      { id: "bacon", name: "培根", defaultUnit: "片", defaultQty: 4 },
      { id: "ham", name: "火腿", defaultUnit: "片", defaultQty: 4 },
    ],
  },
  {
    id: "seafood",
    name: "海鲜",
    icon: "Fish",
    items: [
      { id: "fish", name: "鱼", defaultUnit: "条", defaultQty: 1 },
      { id: "shrimp", name: "虾", defaultUnit: "g", defaultQty: 300 },
      { id: "crab", name: "螃蟹", defaultUnit: "只", defaultQty: 2 },
      { id: "squid", name: "鱿鱼", defaultUnit: "g", defaultQty: 300 },
      { id: "scallop", name: "扇贝", defaultUnit: "个", defaultQty: 6 },
      { id: "clam", name: "花蛤", defaultUnit: "g", defaultQty: 400 },
      { id: "salmon", name: "三文鱼", defaultUnit: "g", defaultQty: 200 },
      { id: "tuna", name: "金枪鱼", defaultUnit: "罐", defaultQty: 1 },
    ],
  },
  {
    id: "dairy",
    name: "蛋奶",
    icon: "Egg",
    items: [
      { id: "egg", name: "鸡蛋", defaultUnit: "个", defaultQty: 3 },
      { id: "milk", name: "牛奶", defaultUnit: "ml", defaultQty: 250 },
      { id: "yogurt", name: "酸奶", defaultUnit: "盒", defaultQty: 1 },
      { id: "cheese", name: "奶酪", defaultUnit: "片", defaultQty: 2 },
      { id: "butter", name: "黄油", defaultUnit: "g", defaultQty: 30 },
      { id: "cream", name: "淡奶油", defaultUnit: "ml", defaultQty: 100 },
      { id: "tofu", name: "豆腐", defaultUnit: "块", defaultQty: 1 },
      { id: "quail_egg", name: "鹌鹑蛋", defaultUnit: "个", defaultQty: 10 },
    ],
  },
  {
    id: "staple",
    name: "主食",
    icon: "Wheat",
    items: [
      { id: "rice", name: "米饭", defaultUnit: "碗", defaultQty: 1 },
      { id: "noodles", name: "面条", defaultUnit: "g", defaultQty: 200 },
      { id: "bread", name: "面包", defaultUnit: "片", defaultQty: 2 },
      { id: "flour", name: "面粉", defaultUnit: "g", defaultQty: 300 },
      { id: "pasta", name: "意大利面", defaultUnit: "g", defaultQty: 150 },
      { id: "rice_noodle", name: "米粉", defaultUnit: "g", defaultQty: 200 },
      {
        id: "dumpling_wrapper",
        name: "饺子皮",
        defaultUnit: "g",
        defaultQty: 300,
      },
      { id: "corn", name: "玉米", defaultUnit: "根", defaultQty: 1 },
      { id: "sweet_potato", name: "红薯", defaultUnit: "个", defaultQty: 2 },
    ],
  },
  {
    id: "seasoning",
    name: "调味",
    icon: "Flame",
    items: [
      { id: "soy_sauce", name: "生抽", defaultUnit: "勺", defaultQty: 2 },
      { id: "oyster_sauce", name: "蚝油", defaultUnit: "勺", defaultQty: 1 },
      { id: "vinegar", name: "醋", defaultUnit: "勺", defaultQty: 1 },
      { id: "cooking_wine", name: "料酒", defaultUnit: "勺", defaultQty: 1 },
      { id: "sugar", name: "白糖", defaultUnit: "g", defaultQty: 20 },
      { id: "salt", name: "盐", defaultUnit: "g", defaultQty: 5 },
      { id: "pepper", name: "胡椒粉", defaultUnit: "g", defaultQty: 3 },
      { id: "chili", name: "辣椒", defaultUnit: "个", defaultQty: 2 },
      { id: "ketchup", name: "番茄酱", defaultUnit: "勺", defaultQty: 2 },
      { id: "sesame_oil", name: "香油", defaultUnit: "勺", defaultQty: 1 },
    ],
  },
];

// 常用食材组合预设
const PRESET_COMBINATIONS = [
  {
    id: "preset_1",
    name: "番茄炒蛋套餐",
    icon: "🍳",
    items: [
      {
        id: "tomato",
        name: "西红柿",
        category: "vegetables",
        unit: "个",
        quantity: 2,
      },
      { id: "egg", name: "鸡蛋", category: "dairy", unit: "个", quantity: 3 },
      {
        id: "scallion",
        name: "葱",
        category: "vegetables",
        unit: "把",
        quantity: 1,
      },
    ],
  },
  {
    id: "preset_2",
    name: "土豆炖肉套餐",
    icon: "🥘",
    items: [
      {
        id: "potato",
        name: "土豆",
        category: "vegetables",
        unit: "个",
        quantity: 2,
      },
      { id: "pork", name: "猪肉", category: "meat", unit: "g", quantity: 300 },
      {
        id: "carrot",
        name: "胡萝卜",
        category: "vegetables",
        unit: "根",
        quantity: 1,
      },
    ],
  },
  {
    id: "preset_3",
    name: "海鲜炒饭套餐",
    icon: "🍤",
    items: [
      { id: "rice", name: "米饭", category: "staple", unit: "碗", quantity: 1 },
      {
        id: "shrimp",
        name: "虾",
        category: "seafood",
        unit: "g",
        quantity: 200,
      },
      { id: "egg", name: "鸡蛋", category: "dairy", unit: "个", quantity: 2 },
    ],
  },
  {
    id: "preset_4",
    name: "家常豆腐套餐",
    icon: "🧊",
    items: [
      { id: "tofu", name: "豆腐", category: "dairy", unit: "块", quantity: 1 },
      {
        id: "minced_pork",
        name: "肉馅",
        category: "meat",
        unit: "g",
        quantity: 150,
      },
      {
        id: "scallion",
        name: "葱",
        category: "vegetables",
        unit: "把",
        quantity: 1,
      },
    ],
  },
];

// LocalStorage keys
const STORAGE_KEY = "fridge-chef-ingredients";
const COMBINATIONS_KEY = "fridge-chef-combinations";

// 防抖函数
function debounce(fn, delay) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// 解析自由输入的食材字符串
function parseIngredientInput(input) {
  // 匹配模式: 食材名 + 数量 + 单位
  // 支持: "鸡肉200g", "西红柿2个", "鸡蛋3个", "牛奶250ml"
  const patterns = [
    // 中文数字 + 单位: "鸡蛋三个"
    /^(.+?)(\d+|[一二两三四五六七八九十百千万]+)(个|只|条|根|颗|头|把|片|块|勺|碗|杯|罐|盒|g|kg|ml|l|克|千克|毫升|升)$/i,
    // 数字 + 单位 + 食材: "200g鸡肉"
    /^(\d+)(个|只|条|根|颗|头|把|片|块|勺|碗|杯|罐|盒|g|kg|ml|l|克|千克|毫升|升)(.+)$/i,
    // 仅食材名
    /^(.+)$/,
  ];

  const trimmed = input.trim();

  // 尝试匹配第一种模式: 食材名 + 数量 + 单位
  let match = trimmed.match(
    /^(.+?)(\d+)(个|只|条|根|颗|头|把|片|块|勺|碗|杯|罐|盒|g|kg|ml|l|克|千克|毫升|升)$/i,
  );
  if (match) {
    return {
      name: match[1].trim(),
      quantity: parseInt(match[2]),
      unit: match[3].toLowerCase(),
    };
  }

  // 尝试匹配第二种模式: 数量 + 单位 + 食材名
  match = trimmed.match(
    /^(\d+)(个|只|条|根|颗|头|把|片|块|勺|碗|杯|罐|盒|g|kg|ml|l|克|千克|毫升|升)(.+)$/i,
  );
  if (match) {
    return {
      name: match[3].trim(),
      quantity: parseInt(match[1]),
      unit: match[2].toLowerCase(),
    };
  }

  // 默认: 仅食材名，数量1，单位个
  return {
    name: trimmed,
    quantity: 1,
    unit: "个",
  };
}

// 中文数字转阿拉伯数字
function chineseToNumber(str) {
  const chineseNums = {
    一: 1,
    二: 2,
    两: 2,
    三: 3,
    四: 4,
    五: 5,
    六: 6,
    七: 7,
    八: 8,
    九: 9,
    十: 10,
    百: 100,
    千: 1000,
    万: 10000,
  };

  let result = 0;
  let temp = 0;

  for (let char of str) {
    const num = chineseNums[char];
    if (num >= 10) {
      if (temp === 0) temp = 1;
      result += temp * num;
      temp = 0;
    } else {
      temp = temp * 10 + num;
    }
  }

  return result + temp;
}

export const useIngredientsStore = defineStore("ingredients", () => {
  // ========== State ==========
  const categories = ref(INGREDIENT_CATEGORIES);
  const selected = ref([]);
  const customCombinations = ref([]);

  // ========== Getters ==========
  const selectedCount = computed(() => selected.value.length);

  const selectedIngredients = computed(() => selected.value);

  // 获取所有食材（扁平化，用于搜索）
  const allIngredients = computed(() => {
    const list = [];
    categories.value.forEach((cat) => {
      cat.items.forEach((item) => {
        list.push({
          ...item,
          category: cat.id,
          categoryName: cat.name,
        });
      });
    });
    return list;
  });

  // 获取所有预设组合（内置 + 自定义）
  const allCombinations = computed(() => {
    return [...PRESET_COMBINATIONS, ...customCombinations.value];
  });

  // ========== Actions ==========

  /**
   * 添加食材到冰箱
   * @param {Object} item - 食材项
   */
  function addIngredient(item) {
    const existingIndex = selected.value.findIndex((s) => s.id === item.id);

    if (existingIndex >= 0) {
      // 已存在，数量+1
      selected.value[existingIndex].quantity += item.quantity || 1;
    } else {
      // 新添加
      selected.value.push({
        id: item.id,
        name: item.name,
        category: item.category,
        unit: item.unit || item.defaultUnit || "个",
        quantity: item.quantity || item.defaultQty || 1,
        addedAt: Date.now(),
      });
    }
  }

  /**
   * 从自由输入添加食材
   * @param {string} input - 用户输入如 "鸡肉200g"
   */
  function addIngredientFromInput(input) {
    const parsed = parseIngredientInput(input);
    const id =
      "custom_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);

    addIngredient({
      id,
      name: parsed.name,
      category: "custom",
      unit: parsed.unit,
      quantity: parsed.quantity,
    });

    return parsed;
  }

  /**
   * 批量添加食材（用于组合）
   * @param {Array} items - 食材列表
   */
  function addIngredientsBatch(items) {
    items.forEach((item) => addIngredient(item));
  }

  /**
   * 保存自定义组合
   * @param {string} name - 组合名称
   */
  function saveCurrentCombination(name) {
    if (selected.value.length === 0) return false;

    const combination = {
      id: "custom_combo_" + Date.now(),
      name: name || `我的组合 ${customCombinations.value.length + 1}`,
      icon: "📦",
      items: selected.value.map((item) => ({ ...item })),
    };

    customCombinations.value.push(combination);
    saveCombinationsToStorage();
    return true;
  }

  /**
   * 删除自定义组合
   * @param {string} id - 组合ID
   */
  function deleteCombination(id) {
    const index = customCombinations.value.findIndex((c) => c.id === id);
    if (index >= 0) {
      customCombinations.value.splice(index, 1);
      saveCombinationsToStorage();
    }
  }

  /**
   * 更新食材数量
   * @param {string} id - 食材ID
   * @param {number} delta - 变化量
   * @param {boolean} isAbsolute - 是否为绝对值
   */
  function updateQuantity(id, delta, isAbsolute = false) {
    const index = selected.value.findIndex((s) => s.id === id);
    if (index < 0) return;

    if (isAbsolute) {
      selected.value[index].quantity = Math.max(1, delta);
    } else {
      const newQty = selected.value[index].quantity + delta;
      selected.value[index].quantity = Math.max(1, newQty);
    }
  }

  /**
   * 更新食材单位
   * @param {string} id - 食材ID
   * @param {string} unit - 新单位
   */
  function updateUnit(id, unit) {
    const index = selected.value.findIndex((s) => s.id === id);
    if (index >= 0) {
      selected.value[index].unit = unit;
    }
  }

  /**
   * 从冰箱移除食材
   * @param {string} id - 食材ID
   */
  function removeIngredient(id) {
    const index = selected.value.findIndex((s) => s.id === id);
    if (index >= 0) {
      selected.value.splice(index, 1);
    }
  }

  /**
   * 清空所有食材
   */
  function clearAll() {
    selected.value = [];
    localStorage.removeItem(STORAGE_KEY);
  }

  /**
   * 保存到 LocalStorage
   */
  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selected.value));
    } catch (e) {
      console.error("Failed to save ingredients:", e);
    }
  }

  /**
   * 保存组合到 LocalStorage
   */
  function saveCombinationsToStorage() {
    try {
      localStorage.setItem(
        COMBINATIONS_KEY,
        JSON.stringify(customCombinations.value),
      );
    } catch (e) {
      console.error("Failed to save combinations:", e);
    }
  }

  /**
   * 从 LocalStorage 加载
   */
  function loadFromStorage() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        selected.value = JSON.parse(data);
      }

      const combos = localStorage.getItem(COMBINATIONS_KEY);
      if (combos) {
        customCombinations.value = JSON.parse(combos);
      }
    } catch (e) {
      console.error("Failed to load from storage:", e);
      selected.value = [];
      customCombinations.value = [];
    }
  }

  /**
   * 搜索食材
   * @param {string} keyword - 搜索关键词
   * @returns {Array} 匹配的食材列表
   */
  function searchIngredients(keyword) {
    if (!keyword.trim()) return [];
    const lowerKeyword = keyword.toLowerCase();
    return allIngredients.value.filter((item) =>
      item.name.toLowerCase().includes(lowerKeyword),
    );
  }

  // ========== 持久化 ==========
  const debouncedSave = debounce(saveToStorage, 300);

  watch(
    selected,
    () => {
      debouncedSave();
    },
    { deep: true },
  );

  // 初始化时加载
  loadFromStorage();

  return {
    // state
    categories,
    selected,
    customCombinations,
    // getters
    selectedCount,
    selectedIngredients,
    allIngredients,
    allCombinations,
    // actions
    addIngredient,
    addIngredientFromInput,
    addIngredientsBatch,
    saveCurrentCombination,
    deleteCombination,
    updateQuantity,
    updateUnit,
    removeIngredient,
    clearAll,
    saveToStorage,
    loadFromStorage,
    searchIngredients,
  };
});
