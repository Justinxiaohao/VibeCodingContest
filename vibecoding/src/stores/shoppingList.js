import { ref, computed } from "vue";
import { defineStore } from "pinia";

/**
 * 智能购物清单系统 Store
 * 支持超市动线优化、语音/手势交互、微信小程序卡片输出
 */

// ==================== 超市区域配置 ====================
// 标准超市动线：生鲜 → 冷藏 → 干货 → 调味 → 日用品
const SUPERMARKET_ZONES = [
  {
    id: "fresh",
    name: "生鲜区",
    order: 1,
    categories: ["vegetables", "meat", "seafood", "fruits"],
    icon: "🥬",
    color: "#22c55e",
    tip: "先买生鲜，保持新鲜",
  },
  {
    id: "cold",
    name: "冷藏区",
    order: 2,
    categories: ["dairy", "frozen", "cold_cuts"],
    icon: "🧊",
    color: "#3b82f6",
    tip: "冷藏食品尽快回家",
  },
  {
    id: "dry",
    name: "干货区",
    order: 3,
    categories: ["staple", "grains", "nuts", "dried"],
    icon: "🌾",
    color: "#f59e0b",
    tip: "米面粮油在此区域",
  },
  {
    id: "seasoning",
    name: "调味区",
    order: 4,
    categories: ["seasoning", "sauces", "spices", "oil"],
    icon: "🧂",
    color: "#ef4444",
    tip: "酱料调料集中区域",
  },
  {
    id: "daily",
    name: "日用品区",
    order: 5,
    categories: ["daily", "cleaning", "paper"],
    icon: "🧴",
    color: "#8b5cf6",
    tip: "最后购买，避免挤压",
  },
];

// 食材分类到超市区域的映射
const CATEGORY_ZONE_MAP = {
  // 生鲜区
  vegetables: "fresh",
  meat: "fresh",
  seafood: "fresh",
  fruits: "fresh",

  // 冷藏区
  dairy: "cold",
  frozen: "cold",
  cold_cuts: "cold",

  // 干货区
  staple: "dry",
  grains: "dry",
  nuts: "dry",
  dried: "dry",

  // 调味区
  seasoning: "seasoning",
  sauces: "seasoning",
  spices: "seasoning",
  oil: "seasoning",

  // 日用品区
  daily: "daily",
  cleaning: "daily",
  paper: "daily",
};

// 常见食材单位换算（统一到克或毫升）
const UNIT_CONVERSIONS = {
  // 重量
  g: 1,
  gram: 1,
  克: 1,
  kg: 1000,
  千克: 1000,
  斤: 500,
  两: 50,

  // 体积
  ml: 1,
  毫升: 1,
  l: 1000,
  l: 1000,
  升: 1000,

  // 数量（估算平均值）
  个: null, // 需要具体食材
  只: null,
  条: null,
  根: null,
  颗: null,
  头: null,
  把: null,
  片: null,
  块: null,
  勺: 15, // 约15ml
  碗: 250, // 约250ml
  杯: 240, // 标准杯240ml
  罐: 400, // 平均
  盒: 500, // 平均
  包: 500, // 平均
  袋: 500, // 平均
};

// 食材平均重量估算（克）
const INGREDIENT_AVERAGE_WEIGHTS = {
  tomato: 150,
  potato: 200,
  carrot: 100,
  cucumber: 200,
  eggplant: 300,
  cabbage: 1000,
  spinach: 200,
  onion: 150,
  scallion: 50,
  garlic: 50,
  egg: 55,
  quail_egg: 12,
  fish: 500,
  apple: 180,
  orange: 150,
  banana: 120,
};

// ==================== Store 定义 ====================
export const useShoppingListStore = defineStore("shoppingList", () => {
  // ========== State ==========
  const shoppingLists = ref([]); // 多个购物清单
  const currentListId = ref(null);
  const selectedRecipes = ref([]); // 用户勾选的目标菜谱
  const voiceInputBuffer = ref(""); // 语音输入缓冲区
  const gestureMode = ref(false); // 手势模式开关
  const purchaseHistory = ref([]); // 购买历史，用于偏好学习
  const userPreferences = ref({
    preferredBrands: {},
    qualityPreferences: {}, // 如 "挑选硬一点的"
    quantityAdjustments: {}, // 用户对数量的习惯性调整
  });

  // ========== Getters ==========

  /**
   * 当前激活的购物清单
   */
  const currentList = computed(() => {
    return (
      shoppingLists.value.find((list) => list.id === currentListId.value) ||
      null
    );
  });

  /**
   * 当前清单的所有项目（按区域分组）
   */
  const groupedItems = computed(() => {
    if (!currentList.value) return {};

    const groups = {};

    // 初始化所有区域
    SUPERMARKET_ZONES.forEach((zone) => {
      groups[zone.id] = {
        ...zone,
        items: [],
      };
    });

    // 分配物品到区域
    currentList.value.items.forEach((item) => {
      const zoneId = getItemZone(item);
      if (groups[zoneId]) {
        groups[zoneId].items.push(item);
      } else {
        // 未分类放入生鲜区
        groups.fresh.items.push(item);
      }
    });

    // 按区域顺序返回
    const sortedGroups = {};
    SUPERMARKET_ZONES.forEach((zone) => {
      if (groups[zone.id].items.length > 0) {
        sortedGroups[zone.id] = groups[zone.id];
      }
    });

    return sortedGroups;
  });

  /**
   * 清单统计信息
   */
  const listStats = computed(() => {
    if (!currentList.value) return { total: 0, checked: 0, zones: 0 };

    const items = currentList.value.items;
    const checked = items.filter((i) => i.checked).length;
    const zones = Object.keys(groupedItems.value).length;

    return {
      total: items.length,
      checked,
      unchecked: items.length - checked,
      zones,
      progress:
        items.length > 0 ? Math.round((checked / items.length) * 100) : 0,
    };
  });

  /**
   * 已勾选但未购买的物品（用于生成清单）
   */
  const pendingItems = computed(() => {
    return selectedRecipes.value.flatMap((recipe) =>
      (recipe.ingredients || []).map((ing) => ({
        ...ing,
        recipeId: recipe.id,
        recipeName: recipe.name,
      })),
    );
  });

  // ========== Actions ==========

  /**
   * 从选中的菜谱生成购物清单
   * 自动聚合去重，按动线排序
   */
  function generateShoppingList(recipes, options = {}) {
    const {
      name = `购物清单 ${new Date().toLocaleDateString("zh-CN")}`,
      mergeDuplicates = true,
      applyPreferences = true,
    } = options;

    // 收集所有食材
    const allIngredients = [];
    recipes.forEach((recipe) => {
      (recipe.ingredients || []).forEach((ing) => {
        allIngredients.push({
          ...ing,
          recipeId: recipe.id,
          recipeName: recipe.name,
          originalQty: ing.quantity,
        });
      });
    });

    // 聚合去重
    let processedItems = mergeDuplicates
      ? mergeDuplicateIngredients(allIngredients)
      : allIngredients;

    // 应用用户偏好调整
    if (applyPreferences) {
      processedItems = processedItems.map((item) => applyUserPreference(item));
    }

    // 按超市动线排序
    processedItems.sort((a, b) => {
      const zoneA = SUPERMARKET_ZONES.find((z) => z.id === getItemZone(a));
      const zoneB = SUPERMARKET_ZONES.find((z) => z.id === getItemZone(b));
      return (zoneA?.order || 99) - (zoneB?.order || 99);
    });

    // 创建新清单
    const newList = {
      id: `list_${Date.now()}`,
      name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      items: processedItems.map((item, index) => ({
        id: `item_${Date.now()}_${index}`,
        ...item,
        checked: false,
        purchased: false,
        note: item.note || "",
        priority: item.priority || "normal", // high, normal, low
      })),
      recipeIds: recipes.map((r) => r.id),
      status: "active", // active, completed, archived
    };

    shoppingLists.value.unshift(newList);
    currentListId.value = newList.id;

    return newList;
  }

  /**
   * 合并重复食材
   */
  function mergeDuplicateIngredients(ingredients) {
    const merged = new Map();

    ingredients.forEach((ing) => {
      const key = ing.id || ing.name;

      if (merged.has(key)) {
        const existing = merged.get(key);
        // 尝试合并数量
        const combinedQty = combineQuantities(existing, ing);
        existing.quantity = combinedQty.quantity;
        existing.unit = combinedQty.unit;
        existing.mergedFrom = existing.mergedFrom || [existing.recipeName];
        existing.mergedFrom.push(ing.recipeName);
        existing.mergeCount = (existing.mergeCount || 1) + 1;
      } else {
        merged.set(key, { ...ing });
      }
    });

    return Array.from(merged.values());
  }

  /**
   * 合并数量（智能单位换算）
   */
  function combineQuantities(item1, item2) {
    // 如果单位相同，直接相加
    if (item1.unit === item2.unit) {
      return {
        quantity: item1.quantity + item2.quantity,
        unit: item1.unit,
      };
    }

    // 尝试转换为标准单位
    const qty1 = convertToStandardUnit(item1.quantity, item1.unit, item1.id);
    const qty2 = convertToStandardUnit(item2.quantity, item2.unit, item2.id);

    if (qty1 !== null && qty2 !== null) {
      const total = qty1 + qty2;
      // 选择更合适的单位显示
      if (total >= 1000 && (item1.unit === "g" || item2.unit === "g")) {
        return { quantity: Math.round(total / 100) / 10, unit: "kg" };
      }
      return { quantity: Math.round(total), unit: "g" };
    }

    // 无法合并，保留原单位并标注
    return {
      quantity: item1.quantity,
      unit: item1.unit,
      additionalQty: `${item2.quantity}${item2.unit}`,
    };
  }

  /**
   * 转换为标准单位
   */
  function convertToStandardUnit(quantity, unit, ingredientId) {
    const conversion = UNIT_CONVERSIONS[unit];
    if (conversion) {
      return quantity * conversion;
    }

    // 对于数量单位，使用食材平均重量估算
    const avgWeight = INGREDIENT_AVERAGE_WEIGHTS[ingredientId];
    if (avgWeight) {
      return quantity * avgWeight;
    }

    return null;
  }

  /**
   * 应用用户偏好
   */
  function applyUserPreference(item) {
    const pref = userPreferences.value;

    // 应用习惯性数量调整
    if (pref.quantityAdjustments[item.id]) {
      const adjustment = pref.quantityAdjustments[item.id];
      item.quantity = Math.round(item.quantity * adjustment);
    }

    // 应用质量偏好备注
    if (pref.qualityPreferences[item.id]) {
      item.note = pref.qualityPreferences[item.id];
    }

    // 应用品牌偏好
    if (pref.preferredBrands[item.id]) {
      item.brand = pref.preferredBrands[item.id];
    }

    return item;
  }

  /**
   * 获取物品所属区域
   */
  function getItemZone(item) {
    return CATEGORY_ZONE_MAP[item.category] || "fresh";
  }

  /**
   * 添加物品到当前清单
   */
  function addItem(item) {
    if (!currentList.value) return null;

    const newItem = {
      id: `item_${Date.now()}`,
      ...item,
      checked: false,
      purchased: false,
      addedAt: Date.now(),
    };

    currentList.value.items.push(newItem);
    currentList.value.updatedAt = Date.now();

    return newItem;
  }

  /**
   * 更新物品数量（支持语音/手势）
   */
  function updateItemQuantity(itemId, delta, mode = "tap") {
    if (!currentList.value) return false;

    const item = currentList.value.items.find((i) => i.id === itemId);
    if (!item) return false;

    // 手势模式：滑动幅度决定调整量
    if (mode === "gesture") {
      // delta 已经是计算好的调整量
      item.quantity = Math.max(1, item.quantity + delta);
    } else {
      // 点击模式：步进调整
      const step = item.quantity < 10 ? 1 : 10;
      item.quantity = Math.max(1, item.quantity + delta * step);
    }

    currentList.value.updatedAt = Date.now();
    return true;
  }

  /**
   * 设置物品备注
   */
  function setItemNote(itemId, note) {
    if (!currentList.value) return false;

    const item = currentList.value.items.find((i) => i.id === itemId);
    if (!item) return false;

    item.note = note;

    // 学习用户偏好
    if (item.id) {
      userPreferences.value.qualityPreferences[item.id] = note;
    }

    currentList.value.updatedAt = Date.now();
    return true;
  }

  /**
   * 切换物品勾选状态
   */
  function toggleItemChecked(itemId) {
    if (!currentList.value) return false;

    const item = currentList.value.items.find((i) => i.id === itemId);
    if (!item) return false;

    item.checked = !item.checked;

    if (item.checked) {
      item.purchasedAt = Date.now();
    }

    currentList.value.updatedAt = Date.now();
    return true;
  }

  /**
   * 删除物品
   */
  function removeItem(itemId) {
    if (!currentList.value) return false;

    const index = currentList.value.items.findIndex((i) => i.id === itemId);
    if (index === -1) return false;

    currentList.value.items.splice(index, 1);
    currentList.value.updatedAt = Date.now();
    return true;
  }

  /**
   * 语音输入处理
   */
  function processVoiceInput(text) {
    // 解析语音指令
    // 支持："增加2个西红柿"、"删除鸡蛋"、"把牛肉改成300克"等

    const patterns = [
      // 增加/添加
      {
        regex: /(?:增加|添加|加)(\d+)?\s*(个|只|条|根|颗|g|kg|斤)?\s*(.+)/,
        action: (match) => ({
          type: "add",
          quantity: parseInt(match[1]) || 1,
          unit: match[2] || "个",
          name: match[3].trim(),
        }),
      },
      // 删除/去掉
      {
        regex: /(?:删除|去掉|移除|不要)(.+)/,
        action: (match) => ({
          type: "remove",
          name: match[1].trim(),
        }),
      },
      // 修改数量
      {
        regex:
          /(?:把|将)?(.+?)(?:改成|改为|换成|变成)(\d+)\s*(个|只|条|根|颗|g|kg|斤)?/,
        action: (match) => ({
          type: "modify",
          name: match[1].trim(),
          quantity: parseInt(match[2]),
          unit: match[3] || "个",
        }),
      },
      // 添加备注
      {
        regex: /(?:给|为)?(.+?)(?:备注|标注|写上)(.+)/,
        action: (match) => ({
          type: "note",
          name: match[1].trim(),
          note: match[2].trim(),
        }),
      },
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern.regex);
      if (match) {
        return pattern.action(match);
      }
    }

    return { type: "unknown", text };
  }

  /**
   * 执行语音指令
   */
  function executeVoiceCommand(command) {
    if (!currentList.value)
      return { success: false, error: "没有活动的购物清单" };

    switch (command.type) {
      case "add": {
        const newItem = addItem({
          name: command.name,
          quantity: command.quantity,
          unit: command.unit,
          category: "custom",
        });
        return { success: true, action: "add", item: newItem };
      }

      case "remove": {
        const item = currentList.value.items.find(
          (i) => i.name.includes(command.name) || command.name.includes(i.name),
        );
        if (item) {
          removeItem(item.id);
          return { success: true, action: "remove", item };
        }
        return { success: false, error: `未找到"${command.name}"` };
      }

      case "modify": {
        const item = currentList.value.items.find(
          (i) => i.name.includes(command.name) || command.name.includes(i.name),
        );
        if (item) {
          item.quantity = command.quantity;
          if (command.unit) item.unit = command.unit;
          currentList.value.updatedAt = Date.now();
          return { success: true, action: "modify", item };
        }
        return { success: false, error: `未找到"${command.name}"` };
      }

      case "note": {
        const item = currentList.value.items.find(
          (i) => i.name.includes(command.name) || command.name.includes(i.name),
        );
        if (item) {
          setItemNote(item.id, command.note);
          return { success: true, action: "note", item };
        }
        return { success: false, error: `未找到"${command.name}"` };
      }

      default:
        return { success: false, error: "无法识别的指令" };
    }
  }

  /**
   * 生成微信小程序卡片数据
   */
  function generateWechatCardData() {
    if (!currentList.value) return null;

    const list = currentList.value;
    const groups = groupedItems.value;

    return {
      type: "shopping_list",
      version: "1.0",
      title: list.name,
      summary: {
        total: listStats.value.total,
        checked: listStats.value.checked,
        zones: listStats.value.zones,
      },
      zones: Object.values(groups).map((zone) => ({
        name: zone.name,
        icon: zone.icon,
        color: zone.color,
        items: zone.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          checked: item.checked,
          note: item.note,
          priority: item.priority,
        })),
      })),
      tips: SUPERMARKET_ZONES.map((z) => ({
        zone: z.name,
        tip: z.tip,
      })),
      generatedAt: Date.now(),
    };
  }

  /**
   * 生成微信小程序分享文本
   */
  function generateWechatShareText() {
    if (!currentList.value) return "";

    const list = currentList.value;
    const groups = groupedItems.value;

    let text = `🛒 ${list.name}\n`;
    text += `━━━━━━━━━━━━━━\n`;

    Object.values(groups).forEach((zone) => {
      text += `\n${zone.icon} ${zone.name}\n`;
      zone.items.forEach((item) => {
        const checkMark = item.checked ? "✅" : "⬜";
        const note = item.note ? ` (${item.note})` : "";
        text += `  ${checkMark} ${item.name} ${item.quantity}${item.unit}${note}\n`;
      });
    });

    text += `\n━━━━━━━━━━━━━━\n`;
    text += `来自 AI 智能冰箱助手`;

    return text;
  }

  /**
   * 记录购买完成
   */
  function completePurchase() {
    if (!currentList.value) return false;

    const list = currentList.value;
    list.status = "completed";
    list.completedAt = Date.now();

    // 记录到购买历史
    purchaseHistory.value.unshift({
      listId: list.id,
      name: list.name,
      completedAt: list.completedAt,
      items: list.items
        .filter((i) => i.purchased)
        .map((i) => ({
          id: i.id,
          name: i.name,
          quantity: i.quantity,
          unit: i.unit,
        })),
    });

    // 学习用户行为
    learnFromPurchase(list);

    return true;
  }

  /**
   * 从购买行为学习偏好
   */
  function learnFromPurchase(list) {
    list.items.forEach((item) => {
      // 学习数量调整模式
      if (item.originalQty && item.quantity !== item.originalQty) {
        const ratio = item.quantity / item.originalQty;
        const current = userPreferences.value.quantityAdjustments[item.id] || 1;
        // 移动平均
        userPreferences.value.quantityAdjustments[item.id] =
          (current + ratio) / 2;
      }

      // 学习质量偏好
      if (item.note) {
        userPreferences.value.qualityPreferences[item.id] = item.note;
      }
    });
  }

  /**
   * 设置手势模式
   */
  function setGestureMode(enabled) {
    gestureMode.value = enabled;
  }

  /**
   * 处理手势操作
   */
  function handleGesture(gesture, itemId) {
    // gesture: 'swipe-up', 'swipe-down', 'swipe-left', 'swipe-right', 'pinch', 'expand'

    switch (gesture) {
      case "swipe-right":
        toggleItemChecked(itemId);
        return { action: "toggle", checked: true };

      case "swipe-left":
        removeItem(itemId);
        return { action: "remove" };

      case "swipe-up":
        updateItemQuantity(itemId, 1, "gesture");
        return { action: "increase" };

      case "swipe-down":
        updateItemQuantity(itemId, -1, "gesture");
        return { action: "decrease" };

      default:
        return { action: "none" };
    }
  }

  /**
   * 选择菜谱
   */
  function selectRecipes(recipes) {
    selectedRecipes.value = recipes;
  }

  /**
   * 切换菜谱选择
   */
  function toggleRecipeSelection(recipe) {
    const index = selectedRecipes.value.findIndex((r) => r.id === recipe.id);
    if (index === -1) {
      selectedRecipes.value.push(recipe);
    } else {
      selectedRecipes.value.splice(index, 1);
    }
  }

  /**
   * 清空选中菜谱
   */
  function clearSelectedRecipes() {
    selectedRecipes.value = [];
  }

  /**
   * 删除购物清单
   */
  function deleteShoppingList(listId) {
    const index = shoppingLists.value.findIndex((l) => l.id === listId);
    if (index === -1) return false;

    shoppingLists.value.splice(index, 1);

    if (currentListId.value === listId) {
      currentListId.value = shoppingLists.value[0]?.id || null;
    }

    return true;
  }

  /**
   * 切换当前清单
   */
  function switchToList(listId) {
    const list = shoppingLists.value.find((l) => l.id === listId);
    if (list) {
      currentListId.value = listId;
      return true;
    }
    return false;
  }

  return {
    // state
    shoppingLists,
    currentListId,
    selectedRecipes,
    voiceInputBuffer,
    gestureMode,
    purchaseHistory,
    userPreferences,

    // getters
    currentList,
    groupedItems,
    listStats,
    pendingItems,

    // actions
    generateShoppingList,
    addItem,
    updateItemQuantity,
    setItemNote,
    toggleItemChecked,
    removeItem,
    processVoiceInput,
    executeVoiceCommand,
    generateWechatCardData,
    generateWechatShareText,
    completePurchase,
    setGestureMode,
    handleGesture,
    selectRecipes,
    toggleRecipeSelection,
    clearSelectedRecipes,
    deleteShoppingList,
    switchToList,
    getItemZone,
    mergeDuplicateIngredients,
  };
});
