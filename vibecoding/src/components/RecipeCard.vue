<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRecipeCollectionStore } from '@/stores/recipeCollection.js'
import { useAIAnalysisStore } from '@/stores/aiAnalysis.js'
import { useUnifiedPreferenceStore } from '@/stores/unifiedPreference.js'
import NutritionRingChart from '@/components/charts/NutritionRingChart.vue'
import PriceTrendChart from '@/components/charts/PriceTrendChart.vue'
import FreshnessIndicator from '@/components/charts/FreshnessIndicator.vue'
import IngredientSubstitutionModal from '@/components/IngredientSubstitutionModal.vue'
import { 
  Clock, ChefHat, ChevronDown, Check, Circle, Flame, Sparkles, 
  Heart, Star, Download, CheckCircle2, MessageSquare, AlertTriangle,
  TrendingDown, TrendingUp, DollarSign, Leaf, Zap, Calendar, RefreshCw
} from 'lucide-vue-next'

const props = defineProps({
  recipe: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['cook', 'view', 'generateShoppingList', 'substituteIngredient'])

const collectionStore = useRecipeCollectionStore()
const aiStore = useAIAnalysisStore()
const unifiedStore = useUnifiedPreferenceStore()

// 步骤展开状态
const isExpanded = ref(false)

// 显示评价弹窗
const showReviewModal = ref(false)

// 显示导出选项
const showExportMenu = ref(false)

// 评价表单
const reviewForm = ref({
  rating: 5,
  comment: '',
  cookedDate: new Date().toISOString().split('T')[0]
})

// 难度颜色映射
const difficultyConfig = computed(() => {
  const map = {
    easy: { color: 'text-emerald-400', bg: 'bg-emerald-500/20', text: '新手友好' },
    medium: { color: 'text-amber-400', bg: 'bg-amber-500/20', text: '家常菜' },
    hard: { color: 'text-rose-400', bg: 'bg-rose-500/20', text: '大厨级' }
  }
  return map[props.recipe.difficulty] || map.easy
})

// 是否已收藏
const isFavorited = computed(() => collectionStore.isFavorite(props.recipe.id))

// 是否已尝试
const isTriedRecipe = computed(() => collectionStore.isTried(props.recipe.id))

// 当前评价
const currentReview = computed(() => collectionStore.getRecipeReview(props.recipe.id))

// 标签颜色映射
function getTagStyle(tag) {
  const map = {
    '快手菜': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    '下饭菜': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    '创意菜': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    '宴客菜': 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    '家常菜': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    '主食': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    '素食': 'bg-green-500/20 text-green-400 border-green-500/30',
    '川菜': 'bg-red-500/20 text-red-400 border-red-500/30',
    '粤菜': 'bg-pink-500/20 text-pink-400 border-pink-500/30',
    '湘菜': 'bg-red-600/20 text-red-500 border-red-600/30',
    '鲁菜': 'bg-amber-600/20 text-amber-500 border-amber-600/30',
    '西餐': 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    '日料': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    '韩料': 'bg-violet-500/20 text-violet-400 border-violet-500/30',
    '东南亚': 'bg-lime-500/20 text-lime-400 border-lime-500/30',
    '早餐': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    '汤羹': 'bg-sky-500/20 text-sky-400 border-sky-500/30',
    '减脂餐': 'bg-teal-500/20 text-teal-400 border-teal-500/30'
  }
  return map[tag] || 'bg-white/10 text-white/70 border-white/20'
}

function toggleExpand() {
  isExpanded.value = !isExpanded.value
  if (isExpanded.value) {
    emit('view', props.recipe)
  }
}

function handleCook() {
  emit('cook', props.recipe)
}

function toggleFavorite() {
  collectionStore.toggleFavorite(props.recipe)
}

function openReviewModal() {
  if (currentReview.value) {
    reviewForm.value = {
      rating: currentReview.value.rating,
      comment: currentReview.value.comment,
      cookedDate: currentReview.value.cookedDate
    }
  }
  showReviewModal.value = true
}

function submitReview() {
  collectionStore.addReview(props.recipe.id, reviewForm.value)
  collectionStore.markAsTried(props.recipe)
  showReviewModal.value = false
}

function toggleExportMenu() {
  showExportMenu.value = !showExportMenu.value
}

function exportAsMarkdown() {
  const markdown = collectionStore.exportAsMarkdown(props.recipe)
  collectionStore.downloadFile(markdown, `${props.recipe.name}.md`, 'text/markdown')
  showExportMenu.value = false
}

function exportAsText() {
  const text = collectionStore.exportAsText(props.recipe)
  collectionStore.downloadFile(text, `${props.recipe.name}.txt`, 'text/plain')
  showExportMenu.value = false
}

// 点击外部关闭导出菜单
function handleClickOutside(event) {
  if (showExportMenu.value && !event.target.closest('.export-menu-container')) {
    showExportMenu.value = false
  }
}

// 监听点击外部
if (typeof window !== 'undefined') {
  window.addEventListener('click', handleClickOutside)
}

// AI分析相关状态
const showAIAnalysis = ref(false)
const analysisLoading = computed(() => aiStore.analysisLoading)

// 食材替代相关状态
const showIngredientSubModal = ref(false)
const selectedIngredient = ref(null)

// 打开食材替代弹窗
function openIngredientSubstitution(ingredient) {
  selectedIngredient.value = ingredient
  showIngredientSubModal.value = true
}

// 处理食材替代
function handleIngredientSubstitution({ original, substitute, cookingAdjustment }) {
  // 找到原食材在菜谱中的索引
  const index = props.recipe.ingredients.findIndex(ing => ing.name === original.name)
  if (index !== -1) {
    // 创建新的食材数组，替换选中的食材
    const newIngredients = [...props.recipe.ingredients]
    newIngredients[index] = {
      ...newIngredients[index],
      name: substitute.name,
      quantity: substitute.quantity || original.quantity,
      unit: substitute.unit || original.unit,
      substituted: true,
      originalIngredient: original,
      cookingAdjustment: cookingAdjustment
    }
    // 更新菜谱
    props.recipe.ingredients = newIngredients
  }
  showIngredientSubModal.value = false
  selectedIngredient.value = null
}

// 营养分析数据
const nutritionAnalysis = computed(() => aiStore.getNutritionAnalysis(props.recipe.id))
const nutritionRatio = computed(() => aiStore.getNutritionRatio(props.recipe.id))
const fitnessRec = computed(() => aiStore.getFitnessRecommendation(props.recipe.id))

// 季节和价格标签
const seasonalTags = computed(() => aiStore.getSeasonalTags(props.recipe.id))
const recipeCost = computed(() => aiStore.getRecipeCost(props.recipe.id))

// 过敏原警告
const allergenWarning = computed(() => aiStore.getAllergenWarning(props.recipe.id))
const isSafe = computed(() => aiStore.isRecipeSafe(props.recipe.id))

// 价格趋势数据（取第一个食材）
const priceTrendData = computed(() => {
  const firstIngredient = props.recipe.ingredients?.[0]
  if (!firstIngredient) return []
  return aiStore.getIngredientPriceTrend(firstIngredient.name, 7)
})

// 次日推荐
const nextDayRec = computed(() => aiStore.getNextDayRecommendation(props.recipe))

// 组件挂载时分析
onMounted(async () => {
  // 执行完整分析
  await aiStore.fullAnalyzeRecipe(props.recipe)
})

function toggleAIAnalysis() {
  showAIAnalysis.value = !showAIAnalysis.value
}

function generateShoppingList() {
  // 生成购物清单并跳转
  const result = unifiedStore.generateSmartShoppingList([props.recipe], {
    name: `${props.recipe.name} - 购物清单`,
  })
  
  // 触发事件让父组件处理跳转
  emit('generateShoppingList', props.recipe)
}
</script>

<template>
  <div class="glass-card rounded-2xl overflow-hidden group hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500">
    <!-- 卡片头部：封面区域 -->
    <div 
      class="h-28 p-5 flex flex-col justify-between relative overflow-hidden"
      :class="recipe.coverColor || 'bg-gradient-to-r from-emerald-600/80 to-teal-600/80'"
    >
      <!-- 背景装饰 -->
      <div class="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
      <div class="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
      
      <!-- 顶部操作按钮 -->
      <div class="relative flex items-start justify-between">
        <!-- 菜名 -->
        <div class="flex-1">
          <h3 class="text-xl font-bold text-white drop-shadow-lg">
            {{ recipe.name }}
          </h3>
          <div class="flex items-center gap-3 mt-2 text-white/80 text-sm">
            <span class="flex items-center gap-1">
              <Clock class="w-4 h-4" />
              {{ recipe.time }}分钟
            </span>
            <span 
              class="px-2 py-0.5 rounded-full text-xs font-medium"
              :class="difficultyConfig.bg"
            >
              <span :class="difficultyConfig.color">{{ difficultyConfig.text }}</span>
            </span>
            <!-- 已尝试标记 -->
            <span v-if="isTriedRecipe" class="flex items-center gap-1 text-emerald-300">
              <CheckCircle2 class="w-4 h-4" />
              已尝试
            </span>
          </div>
        </div>
        
        <!-- 操作按钮组 -->
        <div class="flex items-center gap-2">
          <!-- 收藏按钮 -->
          <button
            @click.stop="toggleFavorite"
            class="w-9 h-9 rounded-xl glass flex items-center justify-center transition-all hover:scale-110"
            :class="isFavorited ? 'bg-rose-500/30 text-rose-400' : 'text-white/70 hover:text-white'"
            :title="isFavorited ? '取消收藏' : '收藏菜谱'"
          >
            <Heart class="w-5 h-5" :fill="isFavorited ? 'currentColor' : 'none'" />
          </button>
          
          <!-- 导出按钮 -->
          <div class="export-menu-container relative">
            <button
              @click.stop="toggleExportMenu"
              class="w-9 h-9 rounded-xl glass flex items-center justify-center text-white/70 hover:text-white transition-all hover:scale-110"
              title="导出菜谱"
            >
              <Download class="w-5 h-5" />
            </button>
            
            <!-- 导出选项菜单 -->
            <div
              v-if="showExportMenu"
              class="absolute right-0 top-full mt-2 glass-card rounded-xl overflow-hidden z-50 min-w-[140px]"
            >
              <button
                @click="exportAsMarkdown"
                class="w-full px-4 py-3 text-left text-sm text-white/80 hover:bg-white/10 transition-colors flex items-center gap-2"
              >
                <span class="text-amber-400">MD</span>
                导出为 Markdown
              </button>
              <button
                @click="exportAsText"
                class="w-full px-4 py-3 text-left text-sm text-white/80 hover:bg-white/10 transition-colors flex items-center gap-2"
              >
                <span class="text-blue-400">TXT</span>
                导出为文本
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 标签 -->
      <div class="relative flex gap-1.5 flex-wrap justify-end mt-2">
        <!-- 菜系标签（如果存在） -->
        <span
          v-if="recipe.cuisine && recipe.cuisine !== '中餐'"
          class="px-2.5 py-1 text-xs font-medium rounded-full border backdrop-blur-sm"
          :class="getTagStyle(recipe.cuisine)"
        >
          {{ recipe.cuisine }}
        </span>
        <!-- 口味标签（如果存在） -->
        <span
          v-if="recipe.taste"
          class="px-2.5 py-1 text-xs font-medium rounded-full border backdrop-blur-sm bg-white/10 text-white/70 border-white/20"
        >
          {{ recipe.taste }}
        </span>
        <span
          v-for="tag in recipe.tags"
          :key="tag"
          class="px-2.5 py-1 text-xs font-medium rounded-full border backdrop-blur-sm"
          :class="getTagStyle(tag)"
        >
          {{ tag }}
        </span>
        
        <!-- AI分析标签 -->
        <!-- 季节标签 -->
        <span
          v-for="tag in seasonalTags"
          :key="tag.type"
          class="px-2.5 py-1 text-xs font-medium rounded-full border backdrop-blur-sm flex items-center gap-1"
          :class="tag.type === 'seasonal' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'"
        >
          <span>{{ tag.icon }}</span>
          {{ tag.label }}
        </span>
        
        <!-- 健身目标标签 -->
        <span
          v-if="fitnessRec?.isRecommended"
          class="px-2.5 py-1 text-xs font-medium rounded-full border backdrop-blur-sm flex items-center gap-1"
          :class="{
            'bg-blue-500/20 text-blue-400 border-blue-500/30': fitnessRec.label === '增肌推荐',
            'bg-green-500/20 text-green-400 border-green-500/30': fitnessRec.label === '减脂友好',
            'bg-amber-500/20 text-amber-400 border-amber-500/30': fitnessRec.label === '均衡饮食'
          }"
        >
          <Zap class="w-3 h-3" />
          {{ fitnessRec.label }}
        </span>
        
        <!-- 过敏原警告 -->
        <span
          v-if="allergenWarning"
          class="px-2.5 py-1 text-xs font-medium rounded-full border backdrop-blur-sm bg-red-500/20 text-red-400 border-red-500/30 flex items-center gap-1"
        >
          <AlertTriangle class="w-3 h-3" />
          {{ allergenWarning.title }}
        </span>
      </div>
    </div>
    
    <!-- 中部：食材清单 -->
    <div class="p-5">
      <h4 class="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3 flex items-center gap-2">
        <Sparkles class="w-3.5 h-3.5" />
        食材准备
      </h4>
      <div class="flex flex-wrap gap-2">
        <span
          v-for="(ing, index) in recipe.ingredients"
          :key="index"
          @click="!ing.owned && openIngredientSubstitution(ing)"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-all cursor-pointer"
          :class="[
            ing.owned 
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' 
              : ing.substituted
                ? 'bg-orange-500/10 text-orange-300 border-orange-500/30 hover:bg-orange-500/20'
                : 'bg-white/5 text-white/50 border-white/10 border-dashed hover:bg-white/10 hover:border-white/20'
          ]"
          :title="!ing.owned ? '点击寻找替代食材' : ''"
        >
          <Check v-if="ing.owned" class="w-3.5 h-3.5" />
          <RefreshCw v-else-if="ing.substituted" class="w-3 h-3" />
          <Circle v-else class="w-3 h-3" />
          {{ ing.name }}
          <span class="text-xs opacity-60">{{ ing.quantity }}</span>
          <span v-if="ing.substituted" class="text-xs text-orange-400 ml-1">(替代)</span>
        </span>
      </div>
      
      <!-- 替代提示 -->
      <div v-if="recipe.ingredients.some(ing => ing.substituted)" class="mt-3 p-3 bg-orange-500/10 rounded-lg border border-orange-500/20">
        <p class="text-xs text-orange-300 flex items-center gap-2">
          <RefreshCw class="w-3.5 h-3.5" />
          已使用替代食材，点击食材可更换替代方案
        </p>
      </div>
    </div>
    
    <!-- 步骤区域 -->
    <div class="border-t border-white/10">
      <button
        @click="toggleExpand"
        class="w-full px-5 py-4 flex items-center justify-between hover:bg-white/5 transition-colors group/step"
      >
        <span class="text-sm font-medium text-white/70 group-hover/step:text-white/90">
          烹饪步骤 ({{ recipe.steps.length }}步)
        </span>
        <div class="w-8 h-8 rounded-lg glass flex items-center justify-center">
          <ChevronDown 
            class="w-5 h-5 text-white/50 transition-transform duration-300"
            :class="{ 'rotate-180': isExpanded }"
          />
        </div>
      </button>
      
      <div
        v-show="isExpanded"
        class="px-5 pb-5"
      >
        <ol class="space-y-3">
          <li
            v-for="(step, index) in recipe.steps"
            :key="index"
            class="flex gap-4"
          >
            <span class="flex-shrink-0 w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 text-sm font-bold flex items-center justify-center border border-emerald-500/30">
              {{ index + 1 }}
            </span>
            <p class="text-sm text-white/70 leading-relaxed pt-1">
              {{ step }}
            </p>
          </li>
        </ol>
      </div>
    </div>
    
    <!-- 我的评价（如果有） -->
    <div v-if="currentReview" class="px-5 py-3 bg-amber-500/5 border-t border-white/10">
      <div class="flex items-start gap-3">
        <div class="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
          <Star class="w-4 h-4 text-amber-400" fill="currentColor" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 mb-1">
            <span class="text-amber-400 text-sm">{{ '★'.repeat(currentReview.rating) }}{{ '☆'.repeat(5 - currentReview.rating) }}</span>
            <span class="text-white/40 text-xs">{{ currentReview.cookedDate }}</span>
          </div>
          <p v-if="currentReview.comment" class="text-white/60 text-sm truncate">{{ currentReview.comment }}</p>
        </div>
        <button
          @click="openReviewModal"
          class="text-xs text-amber-400 hover:text-amber-300 transition-colors"
        >
          编辑
        </button>
      </div>
    </div>
    
    <!-- 底部：操作按钮 -->
    <div class="px-5 py-4 bg-white/5 border-t border-white/10 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div 
          class="w-2 h-2 rounded-full"
          :class="{
            'bg-emerald-400 shadow-lg shadow-emerald-400/50': recipe.difficulty === 'easy',
            'bg-amber-400 shadow-lg shadow-amber-400/50': recipe.difficulty === 'medium',
            'bg-rose-400 shadow-lg shadow-rose-400/50': recipe.difficulty === 'hard'
          }"
        />
        <span class="text-xs text-white/50">
          {{ recipe.ingredients.filter(i => i.owned).length }}/{{ recipe.ingredients.length }} 食材已备齐
        </span>
      </div>
      
      <div class="flex items-center gap-2">
        <!-- 评价按钮 -->
        <button
          @click="openReviewModal"
          class="flex items-center gap-2 px-4 py-2.5 glass text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-all text-sm"
          :class="{ 'text-amber-400 bg-amber-500/10': currentReview }"
        >
          <MessageSquare class="w-4 h-4" />
          {{ currentReview ? '已评价' : '评价' }}
        </button>
        
        <!-- AI分析按钮 -->
        <button
          @click="toggleAIAnalysis"
          class="flex items-center gap-2 px-4 py-2.5 glass text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-all text-sm"
          :class="{ 'text-purple-400 bg-purple-500/10': showAIAnalysis }"
        >
          <Sparkles class="w-4 h-4" />
          AI分析
        </button>
        
        <!-- 购物清单按钮 -->
        <button
          @click="generateShoppingList"
          class="flex items-center gap-2 px-4 py-2.5 glass text-white/70 hover:text-green-400 hover:bg-green-500/10 rounded-xl transition-all text-sm"
        >
          <DollarSign class="w-4 h-4" />
          ¥{{ recipeCost.total || '?' }}
        </button>
        
        <!-- 做菜按钮 -->
        <button
          @click="handleCook"
          class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white text-sm font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-emerald-500/25 active:scale-95"
        >
          <Flame class="w-4 h-4" />
          做这道菜
        </button>
      </div>
    </div>
    
    <!-- AI分析面板 -->
    <div
      v-if="showAIAnalysis"
      class="border-t border-white/10 bg-gradient-to-b from-white/5 to-transparent"
    >
      <!-- 加载状态 -->
      <div v-if="analysisLoading" class="p-6 text-center">
        <div class="relative inline-block">
          <!-- 外层旋转 -->
          <div class="w-10 h-10 border-2 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div>
          <!-- 内层反向旋转 -->
          <div class="absolute inset-1 w-8 h-8 border-2 border-pink-500/20 border-b-pink-500 rounded-full animate-spin" style="animation-direction: reverse; animation-duration: 1.2s;"></div>
          <!-- 中心图标 -->
          <div class="absolute inset-0 flex items-center justify-center">
            <Sparkles class="w-4 h-4 text-purple-400 animate-pulse" />
          </div>
        </div>
        <p class="text-white/50 text-sm mt-3 animate-pulse">AI正在深度分析营养成分...</p>
        <div class="mt-3 w-32 h-1 bg-white/10 rounded-full overflow-hidden mx-auto">
          <div class="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-[shimmer_1.5s_infinite]"></div>
        </div>
      </div>
      
      <div v-else class="p-5 space-y-4">
        <!-- 营养分析 -->
        <div v-if="nutritionAnalysis" class="glass rounded-xl p-4">
          <h4 class="text-sm font-medium text-white/80 mb-3 flex items-center gap-2">
            <Sparkles class="w-4 h-4 text-purple-400" />
            营养分析
            <span class="text-xs text-white/40">({{ nutritionAnalysis.calories }}千卡/份)</span>
          </h4>
          
          <div class="flex items-center gap-4">
            <!-- 营养环形图 -->
            <NutritionRingChart :data="nutritionRatio" :size="100" :stroke-width="10" />
            
            <!-- 详细数据 -->
            <div class="flex-1 grid grid-cols-2 gap-2 text-xs">
              <div class="flex items-center gap-2">
                <div class="w-2 h-2 rounded-full bg-blue-500"></div>
                <span class="text-white/60">蛋白质</span>
                <span class="text-white font-medium">{{ nutritionAnalysis.protein }}g</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-2 h-2 rounded-full bg-green-500"></div>
                <span class="text-white/60">碳水</span>
                <span class="text-white font-medium">{{ nutritionAnalysis.carbs }}g</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-2 h-2 rounded-full bg-amber-500"></div>
                <span class="text-white/60">脂肪</span>
                <span class="text-white font-medium">{{ nutritionAnalysis.fat }}g</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-2 h-2 rounded-full bg-purple-500"></div>
                <span class="text-white/60">膳食纤维</span>
                <span class="text-white font-medium">{{ nutritionAnalysis.fiber }}g</span>
              </div>
            </div>
          </div>
          
          <!-- 健身目标建议 -->
          <div v-if="fitnessRec" class="mt-3 pt-3 border-t border-white/10">
            <div 
              class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
              :class="fitnessRec.isRecommended ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-white/60'"
            >
              <Zap class="w-4 h-4" />
              <span class="font-medium">{{ fitnessRec.label }}</span>
              <span class="text-xs opacity-80">- {{ fitnessRec.reason }}</span>
            </div>
          </div>
        </div>
        
        <!-- 价格与季节分析 -->
        <div class="grid grid-cols-2 gap-3">
          <!-- 成本估算 -->
          <div class="glass rounded-xl p-4">
            <h4 class="text-sm font-medium text-white/80 mb-2 flex items-center gap-2">
              <DollarSign class="w-4 h-4 text-amber-400" />
              成本估算
            </h4>
            <div class="flex items-baseline gap-1">
              <span class="text-2xl font-bold text-white">¥{{ recipeCost.total || '?' }}</span>
              <span class="text-xs text-white/40">/份 ¥{{ recipeCost.perServing || '?' }}</span>
            </div>
            <div v-if="recipeCost.seasonalSavings > 0" class="mt-2 text-xs text-green-400 flex items-center gap-1">
              <TrendingDown class="w-3 h-3" />
              当季可省 ¥{{ recipeCost.seasonalSavings }}
            </div>
          </div>
          
          <!-- 次日推荐 -->
          <div class="glass rounded-xl p-4">
            <h4 class="text-sm font-medium text-white/80 mb-2 flex items-center gap-2">
              <Calendar class="w-4 h-4 text-blue-400" />
              次日推荐
            </h4>
            <p class="text-xs text-white/60 leading-relaxed">
              {{ nextDayRec.recommendationReason }}
            </p>
            <div 
              v-if="nextDayRec.priority === 'high'"
              class="mt-2 px-2 py-1 rounded bg-amber-500/20 text-amber-400 text-xs inline-flex items-center gap-1"
            >
              <Leaf class="w-3 h-3" />
              建议优先
            </div>
          </div>
        </div>
        
        <!-- 价格趋势 -->
        <div v-if="priceTrendData.length > 0" class="glass rounded-xl p-4">
          <h4 class="text-sm font-medium text-white/80 mb-2 flex items-center gap-2">
            <TrendingUp class="w-4 h-4 text-cyan-400" />
            主要食材价格趋势
          </h4>
          <PriceTrendChart :data="priceTrendData" :width="300" :height="60" />
        </div>
        
        <!-- 过敏原详情 -->
        <div v-if="allergenWarning" class="glass rounded-xl p-4 border border-red-500/30 bg-red-500/5">
          <h4 class="text-sm font-medium text-red-400 mb-2 flex items-center gap-2">
            <AlertTriangle class="w-4 h-4" />
            {{ allergenWarning.title }}
          </h4>
          <p class="text-xs text-white/60 mb-3">{{ allergenWarning.message }}</p>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="allergen in allergenWarning.detected"
              :key="allergen.id"
              class="px-2 py-1 rounded-lg text-xs flex items-center gap-1"
              :style="{ backgroundColor: allergen.bgColor || 'rgba(239,68,68,0.2)', color: allergen.color || '#ef4444' }"
            >
              <span>{{ allergen.icon }}</span>
              {{ allergen.name }}
            </span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 评价弹窗 -->
    <div
      v-if="showReviewModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      @click.self="showReviewModal = false"
    >
      <div class="glass-card rounded-2xl p-6 w-full max-w-md animate-fade-in-up">
        <h3 class="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Star class="w-5 h-5 text-amber-400" />
          {{ currentReview ? '编辑评价' : '添加评价' }}
        </h3>
        
        <!-- 星级评分 -->
        <div class="mb-4">
          <label class="text-xs text-white/40 mb-2 block">评分</label>
          <div class="flex items-center gap-2">
            <button
              v-for="star in 5"
              :key="star"
              @click="reviewForm.rating = star"
              class="w-10 h-10 rounded-xl glass flex items-center justify-center transition-all hover:scale-110"
              :class="star <= reviewForm.rating ? 'text-amber-400 bg-amber-500/20' : 'text-white/30'"
            >
              <Star class="w-6 h-6" :fill="star <= reviewForm.rating ? 'currentColor' : 'none'" />
            </button>
          </div>
        </div>
        
        <!-- 烹饪日期 -->
        <div class="mb-4">
          <label class="text-xs text-white/40 mb-2 block">烹饪日期</label>
          <input
            v-model="reviewForm.cookedDate"
            type="date"
            class="input-glass w-full h-11 px-4 rounded-xl text-white"
          />
        </div>
        
        <!-- 评价内容 -->
        <div class="mb-6">
          <label class="text-xs text-white/40 mb-2 block">评价内容（可选）</label>
          <textarea
            v-model="reviewForm.comment"
            rows="3"
            placeholder="分享你的烹饪体验..."
            class="input-glass w-full px-4 py-3 rounded-xl text-white resize-none"
          ></textarea>
        </div>
        
        <!-- 按钮 -->
        <div class="flex gap-3">
          <button
            @click="showReviewModal = false"
            class="flex-1 h-11 rounded-xl glass text-white/70 hover:text-white transition-colors"
          >
            取消
          </button>
          <button
            @click="submitReview"
            class="flex-1 h-11 rounded-xl btn-primary"
          >
            保存评价
          </button>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 食材替代弹窗 -->
  <IngredientSubstitutionModal
    :show="showIngredientSubModal"
    :ingredient="selectedIngredient"
    :recipe-id="recipe.id"
    @close="showIngredientSubModal = false"
    @select="handleIngredientSubstitution"
  />
</template>

<style scoped>
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fade-in-up 0.3s ease-out;
}

/* Date input styling */
input[type="date"]::-webkit-calendar-picker-indicator {
  filter: invert(1);
  opacity: 0.5;
  cursor: pointer;
}

input[type="date"]::-webkit-calendar-picker-indicator:hover {
  opacity: 0.8;
}
</style>
