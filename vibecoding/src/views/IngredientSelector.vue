<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useIngredientsStore } from '@/stores/ingredients.js'
import { useRecipesStore } from '@/stores/recipes.js'
import { useRecipeGenerator } from '@/composables/useRecipeGenerator.js'
import IngredientCard from '@/components/IngredientCard.vue'
import Fridge3D from '@/components/Fridge3D.vue'
import IngredientInputParser from '@/components/IngredientInputParser.vue'
import CombinationCard from '@/components/CombinationCard.vue'
import { Search, Sparkles, ChefHat, ArrowRight, Plus, Package, X, Save, Loader2, AlertCircle, Settings2, Trash2, CheckCircle2 } from 'lucide-vue-next'

const router = useRouter()
const ingredientsStore = useIngredientsStore()
const recipesStore = useRecipesStore()

// 使用新的 AI 食谱生成器
const { 
  recipes, 
  loading, 
  error, 
  loadingText, 
  progress,
  generate, 
  cancel, 
  retry 
} = useRecipeGenerator()

// 用户偏好设置
const preferences = ref({
  cuisine: '不限',
  taste: '不限',
  timeLimit: '不限',
  difficulty: '不限',
  servings: '2-3人'
})

// 显示偏好设置面板
const showPreferences = ref(false)

// 当前选中的分类
const activeCategory = ref('vegetables')

// 搜索关键词
const searchQuery = ref('')

// 自由输入
const freeInput = ref('')
const showFreeInput = ref(false)

// 组合保存弹窗
const showSaveComboDialog = ref(false)
const comboName = ref('')

// 当前分类的食材列表
const currentCategoryItems = computed(() => {
  const category = ingredientsStore.categories.find(c => c.id === activeCategory.value)
  return category ? category.items.map(item => ({
    ...item,
    category: category.id
  })) : []
})

// 搜索结果
const searchResults = computed(() => {
  if (!searchQuery.value.trim()) return []
  return ingredientsStore.searchIngredients(searchQuery.value)
})

// 已选食材ID集合
const selectedIds = computed(() => {
  return new Set(ingredientsStore.selected.map(s => s.id))
})

// 当前分类名称
const currentCategoryName = computed(() => {
  const category = ingredientsStore.categories.find(c => c.id === activeCategory.value)
  return category ? category.name : '食材'
})

// 获取已选食材的数量
function getSelectedQuantity(itemId) {
  const item = ingredientsStore.selected.find(s => s.id === itemId)
  return item ? item.quantity : 0
}

// 处理食材卡片数量更新
function handleUpdateIngredientQuantity(itemId, delta) {
  ingredientsStore.updateQuantity(itemId, delta)
}

// 添加食材
function handleAddIngredient(item) {
  ingredientsStore.addIngredient(item)
}

// 从冰箱移除食材
function handleRemoveFromFridge(id) {
  ingredientsStore.removeIngredient(id)
}

// 处理自由输入添加
function handleParsedAdd(parsed) {
  const id = 'custom_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
  ingredientsStore.addIngredient({
    id,
    name: parsed.name,
    category: 'custom',
    unit: parsed.unit,
    quantity: parsed.quantity
  })
}

// 快速添加组合
function addCombination(combo) {
  ingredientsStore.addIngredientsBatch(combo.items)
}

// 保存当前组合
function saveCombination() {
  if (!comboName.value.trim()) return
  
  const success = ingredientsStore.saveCurrentCombination(comboName.value.trim())
  if (success) {
    comboName.value = ''
    showSaveComboDialog.value = false
  }
}

// 确认删除对话框
const showConfirmDialog = ref(false)
const comboToDelete = ref(null)

// 打开确认删除对话框
function openDeleteConfirm(combo) {
  comboToDelete.value = combo
  showConfirmDialog.value = true
}

// 确认删除
function confirmDelete() {
  if (comboToDelete.value) {
    ingredientsStore.deleteCombination(comboToDelete.value.id)
    showToast('组合删除成功', 'success')
    comboToDelete.value = null
  }
  showConfirmDialog.value = false
}

// 取消删除
function cancelDelete() {
  comboToDelete.value = null
  showConfirmDialog.value = false
}

// Toast 提示
const toast = ref({
  show: false,
  message: '',
  type: 'success'
})

function showToast(message, type = 'success') {
  toast.value = { show: true, message, type }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

// 生成食谱 - 使用新的 AI 服务
async function handleGenerateRecipes() {
  if (ingredientsStore.selectedCount === 0) return
  
  // 设置加载状态到 store，用于 RecipeResults 页面显示
  recipesStore.setLoading(true)
  
  const success = await generate(
    ingredientsStore.selectedIngredients,
    preferences.value
  )
  
  if (success && recipes.value.length > 0) {
    recipesStore.setRecipes(recipes.value)
    router.push('/recipes')
  } else {
    recipesStore.setLoading(false)
  }
}

// 监听错误，自动隐藏
watch(error, (newError) => {
  if (newError) {
    setTimeout(() => {
      // 错误会在 composable 中自动重置
    }, 5000)
  }
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a1025] to-[#1a1a2e]">
    <!-- 背景装饰 -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-20 left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl"></div>
      <div class="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
    </div>
    
    <!-- 主布局：分屏设计 -->
    <div class="relative z-10 flex h-screen">
      <!-- 左侧：食材选择面板 -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- 顶部导航 -->
        <header class="glass-strong px-6 py-4 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
              <ChefHat class="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 class="text-xl font-bold gradient-text">FridgeChef</h1>
              <p class="text-xs text-white/50">AI 智能食谱推荐</p>
            </div>
          </div>
          
          <div class="flex items-center gap-2">
            <!-- 偏好设置按钮 -->
            <button
              @click="showPreferences = !showPreferences"
              class="p-2.5 rounded-xl glass text-white/70 hover:text-white hover:bg-white/10 transition-all"
              :class="{ 'bg-white/10 text-emerald-400': showPreferences }"
            >
              <Settings2 class="w-5 h-5" />
            </button>
            
            <!-- 生成按钮 -->
            <button
              @click="handleGenerateRecipes"
              :disabled="ingredientsStore.selectedCount === 0 || loading"
              class="btn-primary px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm"
              :class="{ 'opacity-50 cursor-not-allowed': ingredientsStore.selectedCount === 0 || loading }"
            >
              <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
              <Sparkles v-else class="w-4 h-4" />
              <span>{{ loading ? '生成中...' : '生成食谱' }}</span>
              <ArrowRight v-if="!loading && ingredientsStore.selectedCount > 0" class="w-4 h-4" />
            </button>
          </div>
        </header>
        
        <!-- 偏好设置面板 -->
        <div 
          v-if="showPreferences"
          class="px-6 py-4 glass border-b border-white/10 animate-fade-in-down"
        >
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-medium text-white/80">烹饪偏好</h3>
            <button @click="showPreferences = false" class="text-white/40 hover:text-white">
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="grid grid-cols-5 gap-3">
            <div>
              <label class="text-xs text-white/40 mb-1 block">菜系</label>
              <select v-model="preferences.cuisine" class="input-glass w-full h-9 px-3 rounded-lg text-sm">
                <option value="不限">不限</option>
                <option value="中餐">中餐</option>
                <option value="川菜">川菜</option>
                <option value="粤菜">粤菜</option>
                <option value="湘菜">湘菜</option>
                <option value="鲁菜">鲁菜</option>
                <option value="西餐">西餐</option>
                <option value="意大利菜">意大利菜</option>
                <option value="法餐">法餐</option>
                <option value="日韩料理">日韩料理</option>
                <option value="日本料理">日本料理</option>
                <option value="韩国料理">韩国料理</option>
                <option value="东南亚">东南亚</option>
                <option value="泰国菜">泰国菜</option>
                <option value="越南菜">越南菜</option>
                <option value="家常菜">家常菜</option>
              </select>
            </div>
            <div>
              <label class="text-xs text-white/40 mb-1 block">口味</label>
              <select v-model="preferences.taste" class="input-glass w-full h-9 px-3 rounded-lg text-sm">
                <option value="不限">不限</option>
                <option value="清淡">清淡</option>
                <option value="微辣">微辣</option>
                <option value="麻辣">麻辣</option>
                <option value="酸辣">酸辣</option>
                <option value="香辣">香辣</option>
                <option value="酸甜">酸甜</option>
                <option value="甜味">甜味</option>
                <option value="咸味">咸味</option>
                <option value="酸味">酸味</option>
                <option value="咸鲜">咸鲜</option>
                <option value="浓郁">浓郁</option>
              </select>
            </div>
            <div>
              <label class="text-xs text-white/40 mb-1 block">时间</label>
              <select v-model="preferences.timeLimit" class="input-glass w-full h-9 px-3 rounded-lg text-sm">
                <option value="不限">不限</option>
                <option value="15分钟内">15分钟内</option>
                <option value="30分钟内">30分钟内</option>
                <option value="1小时内">1小时内</option>
              </select>
            </div>
            <div>
              <label class="text-xs text-white/40 mb-1 block">难度</label>
              <select v-model="preferences.difficulty" class="input-glass w-full h-9 px-3 rounded-lg text-sm">
                <option value="不限">不限</option>
                <option value="新手友好">新手友好</option>
                <option value="简单">简单</option>
                <option value="中等">中等</option>
                <option value="家常菜">家常菜</option>
                <option value="进阶">进阶</option>
                <option value="大厨级">大厨级</option>
              </select>
            </div>
            <div>
              <label class="text-xs text-white/40 mb-1 block">人数</label>
              <select v-model="preferences.servings" class="input-glass w-full h-9 px-3 rounded-lg text-sm">
                <option value="1-2人">1-2人</option>
                <option value="2-3人">2-3人</option>
                <option value="3-4人">3-4人</option>
                <option value="5人以上">5人以上</option>
              </select>
            </div>
          </div>
        </div>
        
        <!-- 统一滚动容器：合并搜索、组合、分类标签和食材网格 -->
        <div class="flex-1 overflow-y-auto glass-scroll smooth-scroll touch-scroll min-h-0">
          <div class="px-6 py-4 space-y-4">
            <!-- 搜索栏 -->
            <div class="relative max-w-md">
              <Search class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="搜索食材..."
                class="input-glass w-full h-12 pl-12 pr-4 rounded-xl"
              />
              
              <!-- 搜索结果下拉 -->
              <div
                v-if="searchQuery && searchResults.length > 0"
                class="absolute top-full left-0 right-0 mt-2 glass-card rounded-xl overflow-hidden z-50 max-h-60 overflow-y-auto"
              >
                <div
                  v-for="item in searchResults"
                  :key="item.id"
                  @click="handleAddIngredient(item); searchQuery = ''"
                  class="px-4 py-3 flex items-center gap-3 hover:bg-white/5 cursor-pointer transition-colors border-b border-white/5 last:border-0"
                >
                  <span class="text-2xl">{{ item.icon || '🥘' }}</span>
                  <div class="flex-1">
                    <span class="text-white/90">{{ item.name }}</span>
                    <span class="text-white/40 text-sm ml-2">{{ item.categoryName }}</span>
                  </div>
                  <span class="text-emerald-400 text-sm">+ 添加</span>
                </div>
              </div>
            </div>
            
            <!-- 自由输入按钮 -->
            <div class="flex gap-2 flex-wrap">
              <button
                @click="showFreeInput = !showFreeInput"
                class="flex items-center gap-2 px-4 py-2 rounded-xl glass text-white/70 hover:text-white hover:bg-white/10 transition-all text-sm"
              >
                <Plus class="w-4 h-4" />
                {{ showFreeInput ? '收起' : '自由输入' }}
              </button>
              
              <button
                v-if="ingredientsStore.selectedCount > 0"
                @click="showSaveComboDialog = true"
                class="flex items-center gap-2 px-4 py-2 rounded-xl glass text-white/70 hover:text-white hover:bg-white/10 transition-all text-sm"
              >
                <Save class="w-4 h-4" />
                保存组合
              </button>
            </div>
            
            <!-- 自由输入区域 - 使用新组件 -->
            <div v-if="showFreeInput" class="animate-fade-in-up">
              <IngredientInputParser
                v-model="freeInput"
                @add="handleParsedAdd"
              />
            </div>
            
            <!-- 常用组合 -->
            <div v-if="ingredientsStore.allCombinations.length > 0">
              <p class="text-white/40 text-xs mb-2 flex items-center gap-1">
                <Package class="w-3.5 h-3.5" />
                快速添加组合
              </p>
              <div class="space-y-2">
                <CombinationCard
                  v-for="combo in ingredientsStore.allCombinations"
                  :key="combo.id"
                  :combo="combo"
                  :is-custom="combo.id.startsWith('custom_')"
                  @add="addCombination"
                  @confirm-delete="openDeleteConfirm"
                />
              </div>
            </div>
            
            <!-- 分类标签 -->
            <div class="pt-2">
              <p class="text-white/40 text-xs mb-2">食材分类</p>
              <div class="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                <button
                  v-for="cat in ingredientsStore.categories"
                  :key="cat.id"
                  @click="activeCategory = cat.id"
                  class="category-tab px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
                  :class="[
                    activeCategory === cat.id
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'text-white/60 hover:text-white/80 hover:bg-white/5 border border-transparent'
                  ]"
                >
                  {{ cat.name }}
                </button>
              </div>
            </div>
            
            <!-- 食材网格 -->
            <div class="pt-2">
              <p class="text-white/40 text-xs mb-2">{{ currentCategoryName }}</p>
              <div class="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
                <IngredientCard
                  v-for="item in currentCategoryItems"
                  :key="item.id"
                  :item="item"
                  :selected="selectedIds.has(item.id)"
                  :selectedQuantity="getSelectedQuantity(item.id)"
                  @add="handleAddIngredient"
                  @update="handleUpdateIngredientQuantity"
                />
              </div>
            </div>
            
            <!-- 底部留白 -->
            <div class="h-4"></div>
          </div>
        </div>
      </div>
      
      <!-- 右侧：3D冰箱可视化 -->
      <div class="w-96 glass-strong border-l border-white/10 flex flex-col">
        <!-- 冰箱标题 -->
        <div class="px-6 py-4 border-b border-white/10">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-white/90">我的冰箱</h2>
            <span 
              v-if="ingredientsStore.selectedCount > 0"
              class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium"
            >
              {{ ingredientsStore.selectedCount }} 种食材
            </span>
          </div>
          <p class="text-sm text-white/40 mt-1">点击食材添加到冰箱</p>
        </div>
        
        <!-- 3D冰箱 -->
        <div class="flex-1 p-6">
          <Fridge3D
            :items="ingredientsStore.selectedIngredients"
            @remove="handleRemoveFromFridge"
          />
        </div>
        
        <!-- 底部统计 -->
        <div class="px-6 py-4 border-t border-white/10">
          <div class="flex items-center justify-between text-sm">
            <span class="text-white/50">已选食材</span>
            <span class="text-white/90 font-medium">{{ ingredientsStore.selectedCount }}</span>
          </div>
          <div class="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
            <div 
              class="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
              :style="{ width: Math.min(ingredientsStore.selectedCount * 10, 100) + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 保存组合弹窗 -->
    <div
      v-if="showSaveComboDialog"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      @click.self="showSaveComboDialog = false"
    >
      <div class="glass-card rounded-2xl p-6 w-full max-w-sm animate-fade-in-up">
        <h3 class="text-lg font-semibold text-white mb-4">保存食材组合</h3>
        <input
          v-model="comboName"
          type="text"
          placeholder="输入组合名称，如：周末聚餐"
          class="input-glass w-full h-12 px-4 rounded-xl mb-4"
          @keyup.enter="saveCombination"
        />
        <div class="flex gap-3">
          <button
            @click="showSaveComboDialog = false"
            class="flex-1 h-11 rounded-xl glass text-white/70 hover:text-white transition-colors"
          >
            取消
          </button>
          <button
            @click="saveCombination"
            :disabled="!comboName.trim()"
            class="flex-1 h-11 rounded-xl btn-primary disabled:opacity-50"
          >
            保存
          </button>
        </div>
      </div>
    </div>
    
    <!-- Loading 遮罩 -->
    <div
      v-if="loading"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm"
    >
      <div class="glass-card rounded-2xl p-8 w-full max-w-md text-center">
        <div class="relative w-20 h-20 mx-auto mb-6">
          <div class="absolute inset-0 rounded-full border-4 border-emerald-500/20"></div>
          <div class="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
          <ChefHat class="absolute inset-0 m-auto w-8 h-8 text-emerald-400" />
        </div>
        <h3 class="text-xl font-semibold text-white mb-2">AI 正在思考</h3>
        <p class="text-white/60 mb-4">{{ loadingText }}</p>
        <div class="h-2 bg-white/10 rounded-full overflow-hidden">
          <div 
            class="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
            :style="{ width: progress + '%' }"
          ></div>
        </div>
        <button
          @click="cancel"
          class="mt-6 px-6 py-2 rounded-xl glass text-white/70 hover:text-white hover:bg-white/10 transition-all text-sm"
        >
          取消生成
        </button>
      </div>
    </div>
    
    <!-- 错误提示 -->
    <div
      v-if="error"
      class="fixed bottom-6 left-1/2 -translate-x-1/2 glass-card px-6 py-4 rounded-xl flex items-center gap-3 animate-fade-in-up"
    >
      <AlertCircle class="w-5 h-5 text-red-400" />
      <span class="text-red-400 text-sm">{{ error }}</span>
      <button
        @click="retry(ingredientsStore.selectedIngredients, preferences)"
        class="ml-2 px-3 py-1 rounded-lg bg-red-500/20 text-red-400 text-sm hover:bg-red-500/30 transition-colors"
      >
        重试
      </button>
    </div>
    
    <!-- 确认删除对话框 -->
    <div
      v-if="showConfirmDialog"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      @click.self="cancelDelete"
    >
      <div class="glass-card rounded-2xl p-6 w-full max-w-sm animate-fade-in-up">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
            <Trash2 class="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h3 class="text-lg font-semibold text-white">确认删除</h3>
            <p class="text-sm text-white/50">此操作无法撤销</p>
          </div>
        </div>
        <p class="text-white/70 mb-6">
          确定要删除组合 <span class="text-emerald-400 font-medium">"{{ comboToDelete?.name }}"</span> 吗？
        </p>
        <div class="flex gap-3">
          <button
            @click="cancelDelete"
            class="flex-1 h-11 rounded-xl glass text-white/70 hover:text-white transition-colors"
          >
            取消
          </button>
          <button
            @click="confirmDelete"
            class="flex-1 h-11 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-colors"
          >
            删除
          </button>
        </div>
      </div>
    </div>
    
    <!-- Toast 提示 -->
    <Transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0 translate-y-4"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-300 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-4"
    >
      <div
        v-if="toast.show"
        class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 glass-card px-6 py-3 rounded-xl flex items-center gap-3"
        :class="toast.type === 'success' ? 'border-emerald-500/30' : 'border-red-500/30'"
      >
        <div
          class="w-6 h-6 rounded-full flex items-center justify-center"
          :class="toast.type === 'success' ? 'bg-emerald-500/20' : 'bg-red-500/20'"
        >
          <CheckCircle2 v-if="toast.type === 'success'" class="w-4 h-4 text-emerald-400" />
          <AlertCircle v-else class="w-4 h-4 text-red-400" />
        </div>
        <span class="text-white/90 text-sm">{{ toast.message }}</span>
      </div>
    </Transition>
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
