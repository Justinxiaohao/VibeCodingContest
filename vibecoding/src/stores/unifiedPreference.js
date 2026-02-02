import { ref, computed, watch } from "vue";
import { defineStore } from "pinia";
import { useIngredientSubstitutionStore } from "./ingredientSubstitution.js";
import { useShoppingListStore } from "./shoppingList.js";

/**
 * 统一偏好学习 Store
 * 实现智能食材替代引擎与购物清单系统的数据互通
 * 持续优化推荐精准度
 */

// LocalStorage key
const UNIFIED_PREFERENCES_KEY = "fridge-chef-unified-preferences";
const SUBSTITUTION_TO_LIST_LEARNING_KEY = "fridge-chef-substitution-list-learning";

export const useUnifiedPreferenceStore = defineStore("unifiedPreference", () => {
  // ========== State ==========
  
  // 跨模块学习数据
  const crossModuleLearning = ref({
    // 替代选择 → 购物行为关联
    substitutionToPurchase: {},
    // 购物偏好 → 替代推荐关联
    purchaseToSubstitution: {},
    // 食材使用频率统计
    ingredientUsageFrequency: {},
    // 替代成功率统计
    substitutionSuccessRate: {},
    // 用户偏好的替代组合
    preferredSubstitutions: {},
  });
  
  // 用户画像
  const userProfile = ref({
    cookingFrequency: 'medium', // low, medium, high
    preferredCuisines: [],
    dietaryRestrictions: [],
    budgetPreference: 'medium', // low, medium, high
    shoppingFrequency: 'weekly', // daily, weekly, biweekly
    storageCapacity: 'normal', // small, normal, large
  });
  
  // 智能推荐权重（动态调整）
  const recommendationWeights = ref({
    flavorSimilarity: 0.35,
    textureMatch: 0.25,
    availability: 0.20,
    historicalPreference: 0.15,
    priceFactor: 0.05,
  });
  
  // 替代记录与购物清单的关联
  const substitutionListLinks = ref([]);
  
  // ========== Getters ==========
  
  /**
   * 获取食材的综合推荐分数
   * 结合替代引擎和购物清单的历史数据
   */
  const getIngredientRecommendationScore = computed(() => {
    return (ingredientId, context = {}) => {
      const subStore = useIngredientSubstitutionStore();
      
      let score = 50; // 基础分
      
      // 1. 替代历史偏好
      const subPref = crossModuleLearning.value.preferredSubstitutions[ingredientId];
      if (subPref) {
        score += subPref.score * recommendationWeights.value.historicalPreference * 100;
      }
      
      // 2. 使用频率
      const frequency = crossModuleLearning.value.ingredientUsageFrequency[ingredientId];
      if (frequency) {
        const normalizedFreq = Math.min(frequency.count / 10, 1);
        score += normalizedFreq * 10;
      }
      
      // 3. 购买成功率
      const purchaseSuccess = crossModuleLearning.value.substitutionToPurchase[ingredientId];
      if (purchaseSuccess) {
        const successRate = purchaseSuccess.purchased / purchaseSuccess.shown;
        score += successRate * 15;
      }
      
      // 4. 可获得性
      const availability = subStore.getAvailabilityScore(ingredientId);
      score += (availability / 100) * recommendationWeights.value.availability * 100;
      
      return Math.min(Math.round(score), 100);
    };
  });
  
  /**
   * 获取智能排序的替代推荐
   */
  const getSmartSortedAlternatives = computed(() => {
    return (originalId, alternatives) => {
      return alternatives.map(alt => {
        const baseScore = alt.scores?.overall || 50;
        const learningScore = getIngredientRecommendationScore.value(alt.id);
        
        // 综合评分
        const combinedScore = baseScore * 0.6 + learningScore * 0.4;
        
        return {
          ...alt,
          smartScore: Math.round(combinedScore),
          reasons: generateRecommendationReasons(alt, originalId),
        };
      }).sort((a, b) => b.smartScore - a.smartScore);
    };
  });
  
  /**
   * 获取购物清单的个性化建议
   */
  const getShoppingListSuggestions = computed(() => {
    return (listItems) => {
      const suggestions = [];
      
      // 基于替代历史推荐"你可能也需要"
      listItems.forEach(item => {
        const relatedSubs = crossModuleLearning.value.purchaseToSubstitution[item.id];
        if (relatedSubs) {
          Object.entries(relatedSubs)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .forEach(([subId, count]) => {
              if (!listItems.some(i => i.id === subId)) {
                suggestions.push({
                  type: 'frequently_together',
                  basedOn: item.name,
                  suggestItem: subId,
                  reason: `购买${item.name}的用户也经常购买`,
                });
              }
            });
        }
      });
      
      // 基于使用频率推荐常备食材
      const lowStockItems = Object.entries(crossModuleLearning.value.ingredientUsageFrequency)
        .filter(([_, data]) => data.frequency > 0.7) // 高频使用
        .filter(([id, _]) => !listItems.some(i => i.id === id))
        .slice(0, 3)
        .map(([id, data]) => ({
          type: 'frequently_used',
          suggestItem: id,
          reason: `您经常使用，建议备货`,
          lastUsed: data.lastUsed,
        }));
      
      suggestions.push(...lowStockItems);
      
      return suggestions;
    };
  });
  
  // ========== Actions ==========
  
  /**
   * 记录替代选择事件
   * 当用户选择使用某个替代方案时调用
   */
  function recordSubstitutionChoice(originalId, substituteId, context = {}) {
    const subStore = useIngredientSubstitutionStore();
    const timestamp = Date.now();
    
    // 1. 记录到替代引擎
    subStore.recordSubstitution(originalId, substituteId, context.recipeId);
    
    // 2. 更新跨模块学习数据
    if (!crossModuleLearning.value.preferredSubstitutions[originalId]) {
      crossModuleLearning.value.preferredSubstitutions[originalId] = {};
    }
    
    const pref = crossModuleLearning.value.preferredSubstitutions[originalId];
    if (!pref[substituteId]) {
      pref[substituteId] = { count: 0, score: 0 };
    }
    
    pref[substituteId].count++;
    pref[substituteId].lastUsed = timestamp;
    
    // 计算偏好分数（指数移动平均）
    const alpha = 0.3;
    pref[substituteId].score = pref[substituteId].score * (1 - alpha) + alpha * 100;
    
    // 3. 记录关联
    substitutionListLinks.value.push({
      id: `link_${timestamp}`,
      originalId,
      substituteId,
      timestamp,
      recipeId: context.recipeId,
      listId: context.listId,
    });
    
    // 4. 更新食材使用频率
    updateIngredientFrequency(substituteId);
    
    saveToStorage();
  }
  
  /**
   * 记录购物清单生成事件
   * 当从菜谱生成购物清单时调用
   */
  function recordShoppingListGeneration(listId, recipes, items) {
    const timestamp = Date.now();
    
    // 检查是否有替代记录需要关联
    recipes.forEach(recipe => {
      // 查找该菜谱相关的替代记录
      const relatedSubs = substitutionListLinks.value.filter(
        link => link.recipeId === recipe.id && !link.listId
      );
      
      // 关联到当前清单
      relatedSubs.forEach(link => {
        link.listId = listId;
      });
    });
    
    // 记录食材出现
    items.forEach(item => {
      if (!crossModuleLearning.value.substitutionToPurchase[item.id]) {
        crossModuleLearning.value.substitutionToPurchase[item.id] = {
          shown: 0,
          purchased: 0,
          lists: [],
        };
      }
      
      const record = crossModuleLearning.value.substitutionToPurchase[item.id];
      record.shown++;
      record.lists.push({ listId, timestamp });
    });
    
    saveToStorage();
  }
  
  /**
   * 记录购买完成事件
   * 当用户完成购物时调用
   */
  function recordPurchaseCompletion(listId, purchasedItems) {
    const timestamp = Date.now();
    
    purchasedItems.forEach(item => {
      // 更新购买统计
      if (crossModuleLearning.value.substitutionToPurchase[item.id]) {
        crossModuleLearning.value.substitutionToPurchase[item.id].purchased++;
      }
      
      // 更新食材使用频率
      updateIngredientFrequency(item.id);
      
      // 检查是否是替代食材，建立购买→替代关联
      const relatedSubLinks = substitutionListLinks.value.filter(
        link => link.substituteId === item.id && link.listId === listId
      );
      
      relatedSubLinks.forEach(link => {
        // 记录这个替代选择最终导致了购买
        if (!crossModuleLearning.value.purchaseToSubstitution[item.id]) {
          crossModuleLearning.value.purchaseToSubstitution[item.id] = {};
        }
        
        const targetId = link.originalId;
        const pref = crossModuleLearning.value.purchaseToSubstitution[item.id];
        pref[targetId] = (pref[targetId] || 0) + 1;
      });
    });
    
    saveToStorage();
  }
  
  /**
   * 更新食材使用频率
   */
  function updateIngredientFrequency(ingredientId) {
    if (!crossModuleLearning.value.ingredientUsageFrequency[ingredientId]) {
      crossModuleLearning.value.ingredientUsageFrequency[ingredientId] = {
        count: 0,
        firstUsed: Date.now(),
        lastUsed: Date.now(),
      };
    }
    
    const freq = crossModuleLearning.value.ingredientUsageFrequency[ingredientId];
    freq.count++;
    freq.lastUsed = Date.now();
    
    // 计算使用频率（最近30天内使用次数 / 30）
    const daysSinceFirst = (Date.now() - freq.firstUsed) / (1000 * 60 * 60 * 24);
    freq.frequency = freq.count / Math.max(daysSinceFirst, 1);
  }
  
  /**
   * 生成推荐理由
   */
  function generateRecommendationReasons(alt, originalId) {
    const reasons = [];
    
    // 基于历史偏好
    const pref = crossModuleLearning.value.preferredSubstitutions[originalId];
    if (pref && pref[alt.id]) {
      reasons.push(`您已使用过 ${pref[alt.id].count} 次`);
    }
    
    // 基于购买成功率
    const purchase = crossModuleLearning.value.substitutionToPurchase[alt.id];
    if (purchase && purchase.shown > 0) {
      const rate = (purchase.purchased / purchase.shown * 100).toFixed(0);
      if (rate > 70) {
        reasons.push(`购买转化率 ${rate}%`);
      }
    }
    
    // 基于可获得性
    if (alt.scores?.availability > 90) {
      reasons.push('超市常见，易购买');
    }
    
    return reasons;
  }
  
  /**
   * 获取个性化替代推荐
   * 结合用户历史行为和当前上下文
   */
  function getPersonalizedSubstitutions(originalId, options = {}) {
    const subStore = useIngredientSubstitutionStore();
    
    // 获取基础替代方案
    const baseAlternatives = subStore.getSubstitutionOptions(originalId, options);
    
    // 应用智能排序
    const sorted = getSmartSortedAlternatives.value(originalId, baseAlternatives);
    
    // 添加个性化标签
    return sorted.map(alt => ({
      ...alt,
      personalized: true,
      isPreferred: isPreferredSubstitution(originalId, alt.id),
      confidence: calculateConfidence(originalId, alt.id),
    }));
  }
  
  /**
   * 检查是否是用户偏好的替代组合
   */
  function isPreferredSubstitution(originalId, substituteId) {
    const pref = crossModuleLearning.value.preferredSubstitutions[originalId];
    if (!pref || !pref[substituteId]) return false;
    
    return pref[substituteId].count >= 2 || pref[substituteId].score > 70;
  }
  
  /**
   * 计算推荐置信度
   */
  function calculateConfidence(originalId, substituteId) {
    let confidence = 50; // 基础置信度
    
    // 基于历史使用次数
    const pref = crossModuleLearning.value.preferredSubstitutions[originalId];
    if (pref && pref[substituteId]) {
      confidence += Math.min(pref[substituteId].count * 10, 30);
    }
    
    // 基于购买成功率
    const purchase = crossModuleLearning.value.substitutionToPurchase[substituteId];
    if (purchase && purchase.shown > 0) {
      const successRate = purchase.purchased / purchase.shown;
      confidence += successRate * 20;
    }
    
    return Math.min(Math.round(confidence), 100);
  }
  
  /**
   * 获取智能购物清单（含替代建议）
   */
  function generateSmartShoppingList(recipes, options = {}) {
    const listStore = useShoppingListStore();
    const subStore = useIngredientSubstitutionStore();
    
    // 检查用户冰箱中已有的食材
    const availableIngredients = options.availableIngredients || [];
    
    // 找出缺失的食材
    const allRequiredIngredients = [];
    recipes.forEach(recipe => {
      (recipe.ingredients || []).forEach(ing => {
        const isAvailable = availableIngredients.some(
          avail => avail.id === ing.id || avail.name === ing.name
        );
        
        if (!isAvailable) {
          allRequiredIngredients.push({
            ...ing,
            recipeId: recipe.id,
            recipeName: recipe.name,
          });
        }
      });
    });
    
    // 为缺失食材提供替代建议
    const substitutions = {};
    allRequiredIngredients.forEach(ing => {
      const subs = getPersonalizedSubstitutions(ing.id, {
        maxResults: 3,
        considerAvailability: true,
      });
      
      if (subs.length > 0) {
        substitutions[ing.id] = subs;
      }
    });
    
    // 生成购物清单
    const list = listStore.generateShoppingList(recipes, {
      ...options,
      applyPreferences: true,
    });
    
    // 记录清单生成事件
    recordShoppingListGeneration(list.id, recipes, list.items);
    
    return {
      list,
      substitutions,
      missingIngredients: allRequiredIngredients,
      suggestions: getShoppingListSuggestions.value(list.items),
    };
  }
  
  /**
   * 同步替代记录到购物清单偏好
   */
  function syncSubstitutionToShoppingList(substitutionRecord) {
    const listStore = useShoppingListStore();
    
    // 如果替代食材被用户接受，提升其在购物清单中的优先级
    if (substitutionRecord.accepted) {
      const substituteId = substitutionRecord.substituteId;
      
      // 更新购物清单的用户偏好
      if (!listStore.userPreferences.preferredSubstitutions) {
        listStore.userPreferences.preferredSubstitutions = {};
      }
      
      listStore.userPreferences.preferredSubstitutions[substituteId] = {
        originalId: substitutionRecord.originalId,
        score: (listStore.userPreferences.preferredSubstitutions[substituteId]?.score || 0) + 1,
        lastUsed: Date.now(),
      };
    }
  }
  
  /**
   * 更新推荐权重
   */
  function updateRecommendationWeights(newWeights) {
    recommendationWeights.value = {
      ...recommendationWeights.value,
      ...newWeights,
    };
    saveToStorage();
  }
  
  /**
   * 更新用户画像
   */
  function updateUserProfile(profile) {
    userProfile.value = {
      ...userProfile.value,
      ...profile,
    };
    saveToStorage();
  }
  
  /**
   * 获取用户偏好报告
   */
  function getUserPreferenceReport() {
    const subStore = useIngredientSubstitutionStore();
    
    return {
      profile: userProfile.value,
      topSubstitutions: getTopSubstitutions(),
      frequentlyUsedIngredients: getFrequentlyUsedIngredients(),
      shoppingPatterns: getShoppingPatterns(),
      recommendationWeights: recommendationWeights.value,
    };
  }
  
  /**
   * 获取最常用的替代组合
   */
  function getTopSubstitutions(limit = 10) {
    const subs = [];
    
    Object.entries(crossModuleLearning.value.preferredSubstitutions).forEach(([originalId, alternatives]) => {
      Object.entries(alternatives).forEach(([substituteId, data]) => {
        subs.push({
          originalId,
          substituteId,
          originalName: subStore.getIngredientName(originalId),
          substituteName: subStore.getIngredientName(substituteId),
          ...data,
        });
      });
    });
    
    return subs
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }
  
  /**
   * 获取最常使用的食材
   */
  function getFrequentlyUsedIngredients(limit = 10) {
    return Object.entries(crossModuleLearning.value.ingredientUsageFrequency)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }
  
  /**
   * 获取购物模式分析
   */
  function getShoppingPatterns() {
    const patterns = {
      avgItemsPerTrip: 0,
      preferredZones: {},
      substitutionAcceptanceRate: 0,
    };
    
    // 计算平均每次购物物品数
    const purchaseData = Object.values(crossModuleLearning.value.substitutionToPurchase);
    if (purchaseData.length > 0) {
      const totalPurchased = purchaseData.reduce((sum, p) => sum + p.purchased, 0);
      const uniqueLists = new Set(purchaseData.flatMap(p => p.lists.map(l => l.listId)));
      patterns.avgItemsPerTrip = uniqueLists.size > 0 
        ? Math.round(totalPurchased / uniqueLists.size) 
        : 0;
    }
    
    // 计算替代接受率
    const subData = Object.values(crossModuleLearning.value.preferredSubstitutions);
    let totalSubs = 0;
    let acceptedSubs = 0;
    
    subData.forEach(alts => {
      Object.values(alts).forEach(data => {
        totalSubs++;
        if (data.count >= 1) acceptedSubs++;
      });
    });
    
    patterns.substitutionAcceptanceRate = totalSubs > 0
      ? (acceptedSubs / totalSubs * 100).toFixed(1)
      : 0;
    
    return patterns;
  }
  
  /**
   * 保存到本地存储
   */
  function saveToStorage() {
    const data = {
      crossModuleLearning: crossModuleLearning.value,
      userProfile: userProfile.value,
      recommendationWeights: recommendationWeights.value,
      substitutionListLinks: substitutionListLinks.value,
    };
    localStorage.setItem(UNIFIED_PREFERENCES_KEY, JSON.stringify(data));
  }
  
  /**
   * 从本地存储加载
   */
  function loadFromStorage() {
    const stored = localStorage.getItem(UNIFIED_PREFERENCES_KEY);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        crossModuleLearning.value = data.crossModuleLearning || crossModuleLearning.value;
        userProfile.value = data.userProfile || userProfile.value;
        recommendationWeights.value = data.recommendationWeights || recommendationWeights.value;
        substitutionListLinks.value = data.substitutionListLinks || substitutionListLinks.value;
      } catch (e) {
        console.error('Failed to load unified preferences:', e);
      }
    }
  }
  
  // 初始化时加载
  loadFromStorage();
  
  return {
    // state
    crossModuleLearning,
    userProfile,
    recommendationWeights,
    substitutionListLinks,
    
    // getters
    getIngredientRecommendationScore,
    getSmartSortedAlternatives,
    getShoppingListSuggestions,
    
    // actions
    recordSubstitutionChoice,
    recordShoppingListGeneration,
    recordPurchaseCompletion,
    getPersonalizedSubstitutions,
    generateSmartShoppingList,
    syncSubstitutionToShoppingList,
    updateRecommendationWeights,
    updateUserProfile,
    getUserPreferenceReport,
    isPreferredSubstitution,
    calculateConfidence,
    saveToStorage,
    loadFromStorage,
  };
});
