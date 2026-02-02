<script setup>
import { ref, computed, watch } from 'vue'
import { useIngredientsStore } from '@/stores/ingredients.js'
import { useRecipesStore } from '@/stores/recipes.js'
import { useUserPreferencesStore } from '@/stores/userPreferences.js'
import { useRecipeCollectionStore } from '@/stores/recipeCollection.js'
import RecipeCard from '@/components/RecipeCard.vue'
import { ChefHat, ArrowLeft, Sparkles, Loader2, SlidersHorizontal, Clock, ChefHat as ChefHatIcon, UtensilsCrossed, Flame, ArrowUpDown, Heart, History, Star, Bookmark, ShoppingCart } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useShoppingListStore } from '@/stores/shoppingList.js'
import { useUnifiedPreferenceStore } from '@/stores/unifiedPreference.js'

const router = useRouter()
const ingredientsStore = useIngredientsStore()
const recipesStore = useRecipesStore()
const userPreferencesStore = useUserPreferencesStore()
const collectionStore = useRecipeCollectionStore()
const shoppingListStore = useShoppingListStore()
const unifiedStore = useUnifiedPreferenceStore()

// 烹饪小贴士
const cookingTips = [
  '食材新鲜度会影响菜品口感，建议优先使用存放时间较长的食材',
  '切菜时保持刀具锋利，可以减少食材氧化变色',
  '热锅凉油可以防止食材粘锅',
  '炒菜时大火快炒能锁住食材营养',
  '调味时先少后多，可以逐步调整到最佳口味',
  '肉类腌制时加入少许淀粉，口感更嫩滑',
  '蔬菜焯水时加少许油和盐，颜色更鲜亮',
  '炖汤时冷水下锅，肉质更鲜嫩',
  '煎鱼前用姜片擦锅，可以防止鱼皮粘锅',
  '炒鸡蛋时加少许水，口感更蓬松',
]

function getRandomTip() {
  return cookingTips[Math.floor(Math.random() * cookingTips.length)]
}

// 是否显示筛选面板
const showFilterPanel = ref(false)

// 是否显示收藏夹
const showFavorites = ref(false)

// 是否显示浏览历史
const showHistory = ref(false)

// 排序方式
const sortBy = ref('smart') // smart: 智能排序, match: 匹配度, time: 时间, difficulty: 难度

// 分页相关
const favoritesPage = ref(1)
const favoritesPageSize = 10
const historyPage = ref(1)
const historyPageSize = 10

// 分页计算 - 收藏夹
const displayedFavorites = computed(() => {
  return collectionStore.favorites.slice(0, favoritesPage.value * favoritesPageSize)
})

const hasMoreFavorites = computed(() => {
  return collectionStore.favorites.length > favoritesPage.value * favoritesPageSize
})

function loadMoreFavorites() {
  favoritesPage.value++
}

// 分页计算 - 浏览历史
const displayedHistory = computed(() => {
  return collectionStore.browsingHistory.slice(0, historyPage.value * historyPageSize)
})

const hasMoreHistory = computed(() => {
  return collectionStore.browsingHistory.length > historyPage.value * historyPageSize
})

function loadMoreHistory() {
  historyPage.value++
}

// 重置分页
watch(showFavorites, (val) => {
  if (val) favoritesPage.value = 1
})

watch(showHistory, (val) => {
  if (val) historyPage.value = 1
})

// 筛选条件
const filters = ref({
  cuisine: 'all',      // 菜系
  taste: 'all',        // 口味
  timeRange: 'all',    // 时间范围
  difficulty: 'all',   // 难度
})

// 菜系选项
const cuisineOptions = [
  { id: 'all', name: '全部菜系' },
  { id: '中餐', name: '中餐' },
  { id: '川菜', name: '川菜' },
  { id: '粤菜', name: '粤菜' },
  { id: '湘菜', name: '湘菜' },
  { id: '鲁菜', name: '鲁菜' },
  { id: '西餐', name: '西餐' },
  { id: '意大利菜', name: '意大利菜' },
  { id: '法餐', name: '法餐' },
  { id: '日韩料理', name: '日韩料理' },
  { id: '日本料理', name: '日本料理' },
  { id: '韩国料理', name: '韩国料理' },
  { id: '东南亚', name: '东南亚' },
  { id: '泰国菜', name: '泰国菜' },
  { id: '越南菜', name: '越南菜' },
  { id: '家常菜', name: '家常菜' },
]

// 口味选项
const tasteOptions = [
  { id: 'all', name: '全部口味' },
  { id: '清淡', name: '清淡' },
  { id: '微辣', name: '微辣' },
  { id: '麻辣', name: '麻辣' },
  { id: '酸辣', name: '酸辣' },
  { id: '香辣', name: '香辣' },
  { id: '酸甜', name: '酸甜' },
  { id: '甜味', name: '甜味' },
  { id: '咸味', name: '咸味' },
  { id: '酸味', name: '酸味' },
  { id: '咸鲜', name: '咸鲜' },
  { id: '浓郁', name: '浓郁' },
]

// 时间范围选项
const timeRangeOptions = [
  { id: 'all', name: '全部时间' },
  { id: '15', name: '15分钟内' },
  { id: '30', name: '30分钟内' },
  { id: '60', name: '1小时内' },
]

// 难度选项
const difficultyOptions = [
  { id: 'all', name: '全部难度' },
  { id: 'easy', name: '新手友好' },
  { id: 'medium', name: '家常菜' },
  { id: 'hard', name: '大厨级' },
]

// 标签筛选
const filterTags = [
  { id: 'all', name: '全部' },
  { id: 'quick', name: '快手菜' },
  { id: 'home', name: '家常菜' },
  { id: 'creative', name: '创意菜' },
  { id: 'party', name: '宴客菜' }
]

// 当前标签筛选
const currentFilter = computed({
  get: () => recipesStore.filterTag,
  set: (val) => recipesStore.setFilterTag(val)
})

// 应用多维度筛选和排序
const filteredAndSortedRecipes = computed(() => {
  let result = [...recipesStore.recipes]

  // 1. 标签筛选
  if (currentFilter.value !== 'all') {
    const tagMap = {
      'quick': '快手菜',
      'home': '家常菜',
      'creative': '创意菜',
      'party': '宴客菜'
    }
    const targetTag = tagMap[currentFilter.value]
    result = result.filter(r => r.tags && r.tags.includes(targetTag))
  }

  // 2. 菜系筛选
  if (filters.value.cuisine !== 'all') {
    result = result.filter(r => r.cuisine === filters.value.cuisine)
  }

  // 3. 口味筛选
  if (filters.value.taste !== 'all') {
    result = result.filter(r => r.taste === filters.value.taste)
  }

  // 4. 时间筛选
  if (filters.value.timeRange !== 'all') {
    const maxTime = parseInt(filters.value.timeRange)
    result = result.filter(r => r.time && r.time <= maxTime)
  }

  // 5. 难度筛选
  if (filters.value.difficulty !== 'all') {
    result = result.filter(r => r.difficulty === filters.value.difficulty)
  }

  // 6. 排序
  result = sortRecipes(result, sortBy.value)

  return result
})

// 排序函数
function sortRecipes(recipes, sortType) {
  const sorted = [...recipes]

  switch (sortType) {
    case 'match':
      // 按食材匹配度排序
      return sorted.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
    
    case 'time':
      // 按烹饪时间排序（短的在前）
      return sorted.sort((a, b) => (a.time || 30) - (b.time || 30))
    
    case 'difficulty':
      // 按难度排序（简单的在前）
      const difficultyOrder = { easy: 1, medium: 2, hard: 3 }
      return sorted.sort((a, b) => {
        const diffA = difficultyOrder[a.difficulty] || 2
        const diffB = difficultyOrder[b.difficulty] || 2
        return diffA - diffB
      })
    
    case 'smart':
    default:
      // 智能排序：综合考虑食材匹配度和用户历史偏好
      return sorted.sort((a, b) => {
        // 食材匹配度权重：60%
        const matchScoreA = (a.matchScore || 80) * 0.6
        const matchScoreB = (b.matchScore || 80) * 0.6

        // 用户偏好匹配权重：40%
        const prefScoreA = userPreferencesStore.calculatePreferenceMatchScore(a) * 0.4
        const prefScoreB = userPreferencesStore.calculatePreferenceMatchScore(b) * 0.4

        const totalA = matchScoreA + prefScoreA
        const totalB = matchScoreB + prefScoreB

        return totalB - totalA
      })
  }
}

// 重置所有筛选
function resetFilters() {
  filters.value = {
    cuisine: 'all',
    taste: 'all',
    timeRange: 'all',
    difficulty: 'all',
  }
  currentFilter.value = 'all'
  sortBy.value = 'smart'
}

// 是否加载中
const isLoading = computed(() => recipesStore.isLoading)

// 返回食材选择
function goBack() {
  router.push('/select')
}

// 重新生成
function handleRegenerate() {
  recipesStore.clearRecipes()
  router.push('/select')
}

// 做这道菜
function handleCook(recipe) {
  // 记录用户交互
  userPreferencesStore.recordRecipeInteraction(recipe, 'cook')
  alert(`开始制作：${recipe.name}`)
}

// 查看食谱详情
function handleViewRecipe(recipe) {
  // 记录用户浏览
  userPreferencesStore.recordRecipeInteraction(recipe, 'view')
  // 添加到浏览历史
  collectionStore.addToHistory(recipe)
}

// 监听食谱变化，自动记录浏览
watch(() => recipesStore.recipes, (newRecipes) => {
  if (newRecipes.length > 0) {
    // 记录所有生成的食谱为已浏览
    newRecipes.forEach(recipe => {
      userPreferencesStore.recordRecipeInteraction(recipe, 'view')
      collectionStore.addToHistory(recipe)
    })
  }
}, { immediate: true })

// 生成购物清单
function generateShoppingList() {
  const recipes = filteredAndSortedRecipes.value.slice(0, 5) // 选择前5个菜谱
  if (recipes.length === 0) {
    alert('请先生成一些菜谱')
    return
  }
  
  const result = unifiedStore.generateSmartShoppingList(recipes, {
    name: `菜谱购物清单 ${new Date().toLocaleDateString('zh-CN')}`,
    availableIngredients: ingredientsStore.selected,
  })
  
  // 跳转到购物清单页面
  router.push('/shopping-list')
}

// 滚动穿透修复 - 弹窗打开时禁止body滚动
watch([showFavorites, showHistory], ([fav, hist]) => {
  if (typeof document !== 'undefined') {
    if (fav || hist) {
      document.body.style.overflow = 'hidden'
      document.body.style.touchAction = 'none'
    } else {
      document.body.style.overflow = ''
      document.body.style.touchAction = ''
    }
  }
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a1025] to-[#1a1a2e]">
    <!-- 背景装饰 -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-40 right-20 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
      <div class="absolute bottom-40 left-20 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl"></div>
    </div>
    
    <div class="relative z-10">
      <!-- 顶部导航 -->
      <header class="glass-strong px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div class="flex items-center gap-4">
          <button
            @click="goBack"
            class="w-10 h-10 rounded-xl glass flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ArrowLeft class="w-5 h-5 text-white/70" />
          </button>
          <div>
            <h1 class="text-xl font-bold text-white/90">推荐食谱</h1>
            <p class="text-xs text-white/50">基于 {{ ingredientsStore.selectedCount }} 种食材生成</p>
          </div>
        </div>
        
        <div class="flex items-center gap-2">
          <!-- 筛选按钮 -->
          <button
            @click="showFilterPanel = !showFilterPanel"
            class="px-4 py-2 rounded-xl glass text-white/70 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2 text-sm"
            :class="{ 'bg-white/10 text-emerald-400': showFilterPanel }"
          >
            <SlidersHorizontal class="w-4 h-4" />
            筛选
          </button>
          
          <button
            @click="handleRegenerate"
            class="px-4 py-2 rounded-xl glass text-white/70 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2 text-sm"
          >
            <Sparkles class="w-4 h-4" />
            重新生成
          </button>
        </div>
      </header>
      
      <!-- 筛选面板 -->
      <div
        v-if="showFilterPanel"
        class="glass-strong border-b border-white/10 px-6 py-4 animate-fade-in-down"
      >
        <div class="max-w-4xl mx-auto">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-medium text-white/80 flex items-center gap-2">
              <SlidersHorizontal class="w-4 h-4" />
              多维度筛选
            </h3>
            <button
              @click="resetFilters"
              class="text-xs text-white/50 hover:text-white/80 transition-colors"
            >
              重置筛选
            </button>
          </div>
          
          <div class="grid grid-cols-5 gap-4">
            <!-- 菜系筛选 -->
            <div>
              <label class="text-xs text-white/40 mb-1.5 block flex items-center gap-1">
                <UtensilsCrossed class="w-3 h-3" />
                菜系
              </label>
              <select v-model="filters.cuisine" class="input-glass w-full h-9 px-3 rounded-lg text-sm">
                <option v-for="opt in cuisineOptions" :key="opt.id" :value="opt.id">
                  {{ opt.name }}
                </option>
              </select>
            </div>
            
            <!-- 口味筛选 -->
            <div>
              <label class="text-xs text-white/40 mb-1.5 block flex items-center gap-1">
                <Flame class="w-3 h-3" />
                口味
              </label>
              <select v-model="filters.taste" class="input-glass w-full h-9 px-3 rounded-lg text-sm">
                <option v-for="opt in tasteOptions" :key="opt.id" :value="opt.id">
                  {{ opt.name }}
                </option>
              </select>
            </div>
            
            <!-- 时间筛选 -->
            <div>
              <label class="text-xs text-white/40 mb-1.5 block flex items-center gap-1">
                <Clock class="w-3 h-3" />
                烹饪时长
              </label>
              <select v-model="filters.timeRange" class="input-glass w-full h-9 px-3 rounded-lg text-sm">
                <option v-for="opt in timeRangeOptions" :key="opt.id" :value="opt.id">
                  {{ opt.name }}
                </option>
              </select>
            </div>
            
            <!-- 难度筛选 -->
            <div>
              <label class="text-xs text-white/40 mb-1.5 block flex items-center gap-1">
                <ChefHatIcon class="w-3 h-3" />
                难度等级
              </label>
              <select v-model="filters.difficulty" class="input-glass w-full h-9 px-3 rounded-lg text-sm">
                <option v-for="opt in difficultyOptions" :key="opt.id" :value="opt.id">
                  {{ opt.name }}
                </option>
              </select>
            </div>
            
            <!-- 排序方式 -->
            <div>
              <label class="text-xs text-white/40 mb-1.5 block flex items-center gap-1">
                <ArrowUpDown class="w-3 h-3" />
                排序方式
              </label>
              <select v-model="sortBy" class="input-glass w-full h-9 px-3 rounded-lg text-sm">
                <option value="smart">智能排序</option>
                <option value="match">食材匹配度</option>
                <option value="time">烹饪时间</option>
                <option value="difficulty">难度等级</option>
              </select>
            </div>
          </div>
          
          <!-- 用户偏好提示 -->
          <div v-if="userPreferencesStore.topCuisines.length > 0" class="mt-4 pt-4 border-t border-white/10">
            <div class="flex items-center gap-4 text-xs text-white/50">
              <span class="flex items-center gap-1">
                <Heart class="w-3 h-3 text-rose-400" />
                根据您的历史偏好：
              </span>
              <span v-if="userPreferencesStore.topCuisines.length > 0">
                偏爱菜系：{{ userPreferencesStore.topCuisines.slice(0, 3).join('、') }}
              </span>
              <span v-if="userPreferencesStore.topTastes.length > 0">
                偏爱口味：{{ userPreferencesStore.topTastes.slice(0, 3).join('、') }}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 加载状态 -->
      <div
        v-if="isLoading"
        class="flex flex-col items-center justify-center py-32"
      >
        <div class="relative">
          <!-- 外层旋转环 -->
          <div class="w-20 h-20 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
          <!-- 中层反向旋转环 -->
          <div class="absolute inset-2 w-16 h-16 rounded-full border-4 border-teal-500/20 border-b-teal-500 animate-spin" style="animation-direction: reverse; animation-duration: 1.5s;"></div>
          <!-- 内层脉冲圆 -->
          <div class="absolute inset-4 w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500/30 to-teal-500/30 animate-pulse flex items-center justify-center">
            <ChefHat class="w-6 h-6 text-emerald-400" />
          </div>
          <!-- 装饰光点 -->
          <div class="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 animate-ping" style="animation-duration: 2s;"></div>
          <div class="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-teal-400 animate-ping" style="animation-duration: 2.5s; animation-delay: 0.5s;"></div>
        </div>
        
        <!-- 动态文字 -->
        <div class="mt-8 text-center">
          <p class="text-white/80 font-medium text-lg animate-pulse">
            {{ recipesStore.loadingText || 'AI正在思考美味组合...' }}
          </p>
          <p class="text-white/40 text-sm mt-2">
            根据您的食材智能匹配中，请稍候
          </p>
        </div>
        
        <!-- 进度条 -->
        <div class="mt-6 w-64 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div 
            class="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
            :style="{ width: (recipesStore.loadingProgress || 0) + '%' }"
          ></div>
        </div>
        
        <!-- 趣味提示 -->
        <div class="mt-4 px-4 py-2 glass rounded-lg">
          <p class="text-xs text-white/50 flex items-center gap-2">
            <Sparkles class="w-3 h-3 text-amber-400" />
            <span>小贴士：{{ getRandomTip() }}</span>
          </p>
        </div>
      </div>
      
      <!-- 食谱列表 -->
      <div v-else-if="recipesStore.hasRecipes" class="max-w-4xl mx-auto px-6 py-8">
        <!-- 标签筛选 -->
        <div class="flex gap-2 mb-6 overflow-x-auto scrollbar-hide pb-2">
          <button
            v-for="tag in filterTags"
            :key="tag.id"
            @click="currentFilter = tag.id"
            class="px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
            :class="[
              currentFilter === tag.id
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/25'
                : 'glass text-white/60 hover:text-white/80'
            ]"
          >
            {{ tag.name }}
          </button>
        </div>
        
         <!-- 结果统计与快捷入口 -->
        <div class="mb-6 flex items-center justify-between">
          <p class="text-white/60">
            为你找到 <span class="text-emerald-400 font-semibold">{{ filteredAndSortedRecipes.length }}</span> 道美味
            <span v-if="sortBy === 'smart'" class="text-white/40 text-sm ml-2">（已按智能推荐排序）</span>
          </p>
          
          <!-- 收藏和历史快捷入口 -->
          <div class="flex items-center gap-2">        
            <button
              @click="generateShoppingList"
              class="px-3 py-2 rounded-xl glass text-white/60 hover:text-green-400 hover:bg-green-500/10 transition-all flex items-center gap-2 text-sm"
            >
              <ShoppingCart class="w-4 h-4" />
              <span>生成购物清单</span>
            </button>
          </div>
        </div>
        
        <!-- 食谱卡片网格 -->
        <div class="grid gap-6">
          <TransitionGroup name="recipe">
            <RecipeCard
              v-for="(recipe, index) in filteredAndSortedRecipes"
              :key="recipe.id"
              :recipe="recipe"
              @cook="handleCook"
              @view="handleViewRecipe"
              class="animate-fade-in-up"
              :style="{ animationDelay: index * 100 + 'ms' }"
            />
          </TransitionGroup>
        </div>
        
        <!-- 无筛选结果提示 -->
        <div v-if="filteredAndSortedRecipes.length === 0" class="text-center py-16">
          <div class="w-20 h-20 rounded-full glass flex items-center justify-center mx-auto mb-4">
            <SlidersHorizontal class="w-10 h-10 text-white/30" />
          </div>
          <p class="text-white/60 mb-2">没有符合筛选条件的食谱</p>
          <button
            @click="resetFilters"
            class="text-emerald-400 hover:text-emerald-300 text-sm"
          >
            重置筛选条件
          </button>
        </div>
      </div>
      
      <!-- 无结果 -->
      <div v-else class="flex flex-col items-center justify-center py-32">
        <div class="w-24 h-24 rounded-full glass flex items-center justify-center mb-6">
          <ChefHat class="w-12 h-12 text-white/30" />
        </div>
        <h3 class="text-lg font-semibold text-white/70 mb-2">还没有生成食谱</h3>
        <p class="text-white/40 mb-6">去添加食材，让AI为你推荐美味</p>
        <button
          @click="goBack"
          class="btn-primary px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <ArrowLeft class="w-4 h-4" />
          去选择食材
        </button>
      </div>
      
      <!-- 收藏夹弹窗 -->
      <div
        v-if="showFavorites"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overscroll-contain"
        @click.self="showFavorites = false"
        @touchmove.prevent
      >
        <div class="glass-card rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col animate-fade-in-up overscroll-contain">
          <div class="px-6 py-4 border-b border-white/10 flex items-center justify-between flex-shrink-0">
            <h3 class="text-lg font-semibold text-white flex items-center gap-2">
              <Bookmark class="w-5 h-5 text-rose-400" />
              我的收藏
              <span v-if="collectionStore.favoritesCount > 0" class="text-sm text-white/50">
                ({{ collectionStore.favoritesCount }})
              </span>
            </h3>
            <button
              @click="showFavorites = false"
              class="w-8 h-8 rounded-lg glass flex items-center justify-center text-white/50 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
          
          <div class="flex-1 overflow-y-auto glass-scroll smooth-scroll touch-scroll p-6 pr-4">
            <div v-if="collectionStore.favorites.length > 0" class="grid gap-4">
              <div
                v-for="recipe in displayedFavorites"
                :key="recipe.id"
                class="glass rounded-xl p-4 flex items-center gap-4 group hover:bg-white/5 transition-colors"
              >
                <div
                  class="w-16 h-16 rounded-xl flex-shrink-0"
                  :class="recipe.coverColor || 'bg-gradient-to-br from-emerald-500 to-teal-500'"
                ></div>
                <div class="flex-1 min-w-0">
                  <h4 class="text-white font-medium truncate">{{ recipe.name }}</h4>
                  <div class="flex items-center gap-2 mt-1 text-sm text-white/50">
                    <span>{{ recipe.cuisine || '中餐' }}</span>
                    <span>·</span>
                    <span>{{ recipe.time }}分钟</span>
                    <span>·</span>
                    <span>{{ recipe.difficulty === 'easy' ? '新手友好' : recipe.difficulty === 'medium' ? '家常菜' : '大厨级' }}</span>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    @click="collectionStore.removeFromFavorites(recipe.id)"
                    class="w-9 h-9 rounded-lg glass flex items-center justify-center text-rose-400 hover:bg-rose-500/20 transition-colors"
                    title="取消收藏"
                  >
                    <Heart class="w-5 h-5" fill="currentColor" />
                  </button>
                </div>
              </div>
              
              <!-- 加载更多 -->
              <div v-if="hasMoreFavorites" class="text-center py-4">
                <button
                  @click="loadMoreFavorites"
                  class="px-6 py-2 rounded-xl glass text-white/60 hover:text-white hover:bg-white/10 transition-all text-sm"
                >
                  加载更多 ({{ collectionStore.favorites.length - favoritesPage * favoritesPageSize }})
                </button>
              </div>
            </div>
            
            <div v-else class="text-center py-12">
              <div class="w-16 h-16 rounded-full glass flex items-center justify-center mx-auto mb-4">
                <Bookmark class="w-8 h-8 text-white/30" />
              </div>
              <p class="text-white/50">还没有收藏任何菜谱</p>
              <p class="text-white/30 text-sm mt-1">点击菜谱卡片上的爱心图标收藏喜欢的菜谱</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 浏览历史弹窗 -->
      <div
        v-if="showHistory"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overscroll-contain"
        @click.self="showHistory = false"
        @touchmove.prevent
      >
        <div class="glass-card rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col animate-fade-in-up overscroll-contain">
          <div class="px-6 py-4 border-b border-white/10 flex items-center justify-between flex-shrink-0">
            <h3 class="text-lg font-semibold text-white flex items-center gap-2">
              <History class="w-5 h-5 text-amber-400" />
              浏览历史
              <span v-if="collectionStore.browsingHistory.length > 0" class="text-sm text-white/50">
                ({{ collectionStore.browsingHistory.length }})
              </span>
            </h3>
            <div class="flex items-center gap-2">
              <button
                v-if="collectionStore.browsingHistory.length > 0"
                @click="collectionStore.clearHistory()"
                class="text-xs text-white/40 hover:text-white/70 transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
              >
                清空历史
              </button>
              <button
                @click="showHistory = false"
                class="w-8 h-8 rounded-lg glass flex items-center justify-center text-white/50 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
          </div>
          
          <div class="flex-1 overflow-y-auto glass-scroll smooth-scroll touch-scroll p-6 pr-4">
            <div v-if="displayedHistory.length > 0" class="space-y-3">
              <div
                v-for="item in displayedHistory"
                :key="item.id + item.viewedAt"
                class="glass rounded-xl p-4 flex items-center gap-4 group hover:bg-white/5 transition-colors"
              >
                <div
                  class="w-14 h-14 rounded-xl flex-shrink-0"
                  :class="item.coverColor || 'bg-gradient-to-br from-emerald-500 to-teal-500'"
                ></div>
                <div class="flex-1 min-w-0">
                  <h4 class="text-white font-medium truncate">{{ item.name }}</h4>
                  <div class="flex items-center gap-2 mt-1 text-sm text-white/50">
                    <span>{{ item.cuisine || '中餐' }}</span>
                    <span>·</span>
                    <span>{{ item.time }}分钟</span>
                  </div>
                </div>
                <div class="text-right flex-shrink-0">
                  <p class="text-xs text-white/30">
                    {{ new Date(item.viewedAt).toLocaleDateString() }}
                  </p>
                  <p class="text-xs text-white/20">
                    {{ new Date(item.viewedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }}
                  </p>
                </div>
              </div>
              
              <!-- 加载更多 -->
              <div v-if="hasMoreHistory" class="text-center py-4">
                <button
                  @click="loadMoreHistory"
                  class="px-6 py-2 rounded-xl glass text-white/60 hover:text-white hover:bg-white/10 transition-all text-sm"
                >
                  加载更多 ({{ collectionStore.browsingHistory.length - historyPage * historyPageSize }})
                </button>
              </div>
            </div>
            
            <div v-else class="text-center py-12">
              <div class="w-16 h-16 rounded-full glass flex items-center justify-center mx-auto mb-4">
                <History class="w-8 h-8 text-white/30" />
              </div>
              <p class="text-white/50">还没有浏览记录</p>
              <p class="text-white/30 text-sm mt-1">浏览过的菜谱会显示在这里</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.recipe-enter-active,
.recipe-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.recipe-enter-from {
  opacity: 0;
  transform: translateY(30px);
}

.recipe-leave-to {
  opacity: 0;
  transform: translateY(-30px);
}

@keyframes fade-in-down {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-down {
  animation: fade-in-down 0.3s ease-out;
}
</style>
