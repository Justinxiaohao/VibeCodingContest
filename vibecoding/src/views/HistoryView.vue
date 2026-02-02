<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useRecipeCollectionStore } from '@/stores/recipeCollection.js'
import { useIngredientsStore } from '@/stores/ingredients.js'
import { useRecipesStore } from '@/stores/recipes.js'
import { History, ArrowLeft, Search, Calendar, Clock, ChefHat, RotateCcw, ExternalLink, Trash2, Filter } from 'lucide-vue-next'

const router = useRouter()
const collectionStore = useRecipeCollectionStore()
const ingredientsStore = useIngredientsStore()
const recipesStore = useRecipesStore()

// 搜索关键词
const searchQuery = ref('')

// 日期筛选
const dateFilter = ref('all')
const showFilters = ref(false)

// 返回主页
function goBack() {
  router.push('/')
}

// 按日期分组的历史记录
const groupedHistory = computed(() => {
  const groups = {}
  
  // 筛选
  let filtered = [...collectionStore.browsingHistory]
  
  // 搜索筛选
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(r => 
      r.name.toLowerCase().includes(query) ||
      r.tags?.some(t => t.toLowerCase().includes(query)) ||
      r.cuisine?.toLowerCase().includes(query)
    )
  }
  
  // 日期筛选
  const now = new Date()
  if (dateFilter.value === 'today') {
    filtered = filtered.filter(r => {
      const date = new Date(r.timestamp || r.viewedAt || Date.now())
      return date.toDateString() === now.toDateString()
    })
  } else if (dateFilter.value === 'week') {
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000)
    filtered = filtered.filter(r => {
      const date = new Date(r.timestamp || r.viewedAt || Date.now())
      return date >= weekAgo
    })
  } else if (dateFilter.value === 'month') {
    const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000)
    filtered = filtered.filter(r => {
      const date = new Date(r.timestamp || r.viewedAt || Date.now())
      return date >= monthAgo
    })
  }
  
  // 按日期分组
  filtered.forEach(recipe => {
    const date = new Date(recipe.timestamp || recipe.viewedAt || Date.now())
    const dateKey = date.toLocaleDateString('zh-CN', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      weekday: 'short'
    })
    
    if (!groups[dateKey]) {
      groups[dateKey] = {
        date: dateKey,
        timestamp: date.getTime(),
        recipes: []
      }
    }
    groups[dateKey].recipes.push(recipe)
  })
  
  // 转换为数组并按日期倒序
  return Object.values(groups).sort((a, b) => b.timestamp - a.timestamp)
})

// 日期筛选选项
const dateFilterOptions = [
  { id: 'all', name: '全部时间' },
  { id: 'today', name: '今天' },
  { id: 'week', name: '最近7天' },
  { id: 'month', name: '最近30天' }
]

// 查看菜谱详情
const selectedRecipe = ref(null)
const showDetailModal = ref(false)

function viewRecipe(recipe) {
  selectedRecipe.value = recipe
  showDetailModal.value = true
}

// 关闭详情弹窗
function closeDetailModal() {
  showDetailModal.value = false
  selectedRecipe.value = null
}

// 重新生成变体
function regenerateVariant(recipe) {
  // 将食材添加到选择中
  if (recipe.ingredients) {
    ingredientsStore.clearAll()
    recipe.ingredients.forEach(ing => {
      if (ing.owned || ing.status === 'have') {
        ingredientsStore.addIngredient({
          id: 'hist_' + Date.now() + '_' + Math.random(),
          name: ing.name,
          quantity: ing.quantity,
          unit: ing.unit || '个',
          category: 'custom'
        })
      }
    })
  }
  router.push('/select')
}

// 删除历史记录
function removeFromHistory(recipeId) {
  collectionStore.removeFromHistory(recipeId)
}

// 清空历史
function clearAllHistory() {
  if (confirm('确定要清空所有历史记录吗？')) {
    collectionStore.clearHistory()
  }
}

// 获取难度文本
function getDifficultyText(difficulty) {
  const texts = {
    easy: '新手友好',
    medium: '家常菜',
    hard: '大厨级'
  }
  return texts[difficulty] || difficulty
}

// 格式化时间
function formatTime(timestamp) {
  const date = new Date(timestamp || Date.now())
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
  <div class="min-h-screen bg-[#0a0a0f]">
    <!-- 背景装饰 -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-0 left-0 w-96 h-96 bg-amber-600/20 rounded-full blur-[120px]"></div>
      <div class="absolute bottom-0 right-0 w-80 h-80 bg-orange-600/15 rounded-full blur-[100px]"></div>
    </div>

    <div class="relative z-10">
      <!-- 顶部导航 -->
      <header class="glass-strong px-8 py-4 flex items-center justify-between sticky top-0 z-50">
        <div class="flex items-center gap-4">
          <button
            @click="goBack"
            class="w-10 h-10 rounded-xl glass flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ArrowLeft class="w-5 h-5 text-white/70" />
          </button>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <History class="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 class="text-xl font-bold text-white">历史记录</h1>
              <p class="text-xs text-white/50">{{ collectionStore.historyCount }} 条浏览记录</p>
            </div>
          </div>
        </div>

        <!-- 搜索和筛选 -->
        <div class="flex items-center gap-3">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索历史记录..."
              class="input-glass w-64 h-10 pl-10 pr-4 rounded-xl text-sm"
            />
          </div>
          <button
            @click="showFilters = !showFilters"
            class="w-10 h-10 rounded-xl glass flex items-center justify-center hover:bg-white/10 transition-colors"
            :class="{ 'bg-white/10': showFilters }"
          >
            <Filter class="w-4 h-4 text-white/70" />
          </button>
          <button
            @click="clearAllHistory"
            class="px-4 h-10 rounded-xl glass text-white/70 hover:text-rose-400 hover:bg-rose-500/10 transition-colors text-sm"
          >
            清空历史
          </button>
        </div>
      </header>

      <!-- 筛选面板 -->
      <div
        v-if="showFilters"
        class="glass-strong border-b border-white/10 px-8 py-4 animate-fade-in-down"
      >
        <div class="flex items-center gap-6">
          <div class="flex items-center gap-3">
            <label class="text-sm text-white/50">时间范围：</label>
            <select v-model="dateFilter" class="input-glass h-9 px-3 rounded-lg text-sm">
              <option v-for="opt in dateFilterOptions" :key="opt.id" :value="opt.id">
                {{ opt.name }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- 主要内容 -->
      <main class="max-w-4xl mx-auto px-8 py-8">
        <!-- 空状态 -->
        <div v-if="collectionStore.browsingHistory.length === 0" class="text-center py-20">
          <div class="w-24 h-24 rounded-full glass flex items-center justify-center mx-auto mb-6">
            <History class="w-12 h-12 text-white/30" />
          </div>
          <h3 class="text-xl font-semibold text-white/70 mb-2">暂无历史记录</h3>
          <p class="text-white/40 mb-6">开始生成食谱，记录将自动保存</p>
          <button
            @click="$router.push('/select')"
            class="btn-primary px-6 py-3 rounded-xl"
          >
            去生成食谱
          </button>
        </div>

        <!-- 时间轴 -->
        <div v-else-if="groupedHistory.length > 0" class="space-y-8">
          <div v-for="group in groupedHistory" :key="group.date" class="relative">
            <!-- 日期标题 -->
            <div class="flex items-center gap-3 mb-4 sticky top-20 z-10">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
                <Calendar class="w-5 h-5 text-amber-400" />
              </div>
              <h3 class="text-lg font-semibold text-white">{{ group.date }}</h3>
              <div class="flex-1 h-px bg-white/10"></div>
              <span class="text-sm text-white/40">{{ group.recipes.length }} 道菜谱</span>
            </div>

            <!-- 时间线 -->
            <div class="relative pl-5">
              <!-- 时间线 -->
              <div class="absolute left-4 top-0 bottom-0 w-px bg-white/10"></div>

              <!-- 食谱列表 -->
              <div class="space-y-4">
                <div
                  v-for="recipe in group.recipes"
                  :key="recipe.id"
                  class="relative ml-6"
                >
                  <!-- 时间点 -->
                  <div class="absolute -left-6 top-6 w-3 h-3 rounded-full bg-amber-500 border-2 border-[#0a0a0f]"></div>
                  
                  <!-- 卡片 -->
                  <div class="glass-card rounded-2xl p-4 flex items-center gap-4 hover:bg-white/5 transition-colors group">
                    <!-- 封面 -->
                    <div 
                      class="w-24 h-24 rounded-xl flex-shrink-0 overflow-hidden"
                      :class="`bg-gradient-to-br ${recipe.coverColor || 'from-purple-400 to-violet-400'}`"
                    >
                      <div class="w-full h-full flex items-center justify-center">
                        <ChefHat class="w-10 h-10 text-white/50" />
                      </div>
                    </div>

                    <!-- 信息 -->
                    <div class="flex-1 min-w-0">
                      <div class="flex items-start justify-between">
                        <div>
                          <h4 class="text-lg font-semibold text-white group-hover:text-amber-300 transition-colors">{{ recipe.name }}</h4>
                          <div class="flex items-center gap-3 mt-1 text-sm text-white/50">
                            <span class="flex items-center gap-1">
                              <Clock class="w-4 h-4" />
                              {{ recipe.time }}分钟
                            </span>
                            <span>{{ recipe.cuisine }}</span>
                            <span class="px-2 py-0.5 rounded-full bg-white/10">{{ getDifficultyText(recipe.difficulty) }}</span>
                          </div>
                        </div>
                        <span class="text-sm text-white/30">{{ formatTime(recipe.timestamp || recipe.viewedAt) }}</span>
                      </div>

                      <div class="flex items-center gap-2 mt-3">
                        <span
                          v-for="tag in recipe.tags?.slice(0, 3)"
                          :key="tag"
                          class="px-2 py-1 rounded-lg text-xs bg-white/5 text-white/60"
                        >
                          {{ tag }}
                        </span>
                      </div>
                    </div>

                    <!-- 操作按钮 -->
                    <div class="flex flex-col gap-2">
                      <button
                        @click="viewRecipe(recipe)"
                        class="w-10 h-10 rounded-xl glass flex items-center justify-center hover:bg-purple-500/20 transition-colors"
                        title="查看详情"
                      >
                        <ExternalLink class="w-4 h-4 text-white/70" />
                      </button>
                      <button
                        @click="regenerateVariant(recipe)"
                        class="w-10 h-10 rounded-xl glass flex items-center justify-center hover:bg-amber-500/20 transition-colors"
                        title="重新生成变体"
                      >
                        <RotateCcw class="w-4 h-4 text-white/70" />
                      </button>
                      <button
                        @click="removeFromHistory(recipe.id)"
                        class="w-10 h-10 rounded-xl glass flex items-center justify-center hover:bg-rose-500/20 transition-colors"
                        title="删除记录"
                      >
                        <Trash2 class="w-4 h-4 text-white/70" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 无筛选结果 -->
        <div v-else class="text-center py-20">
          <Search class="w-16 h-16 text-white/20 mx-auto mb-4" />
          <p class="text-white/50">没有找到匹配的历史记录</p>
        </div>
      </main>
    </div>

    <!-- 详情弹窗 -->
    <Transition name="modal">
      <div
        v-if="showDetailModal && selectedRecipe"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        @click.self="closeDetailModal"
      >
        <div class="glass-card rounded-3xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col animate-fade-in-up">
          <!-- 弹窗头部 -->
          <div class="relative h-48 overflow-hidden">
            <div 
              class="absolute inset-0"
              :class="`bg-gradient-to-br ${selectedRecipe.coverColor || 'from-purple-400 to-violet-400'}`"
            ></div>
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <button
              @click="closeDetailModal"
              class="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/30 flex items-center justify-center hover:bg-black/50 transition-colors"
            >
              <span class="text-white text-xl">&times;</span>
            </button>
            <div class="absolute bottom-4 left-6 right-6">
              <h2 class="text-2xl font-bold text-white mb-2">{{ selectedRecipe.name }}</h2>
              <div class="flex items-center gap-3">
                <span class="px-3 py-1 rounded-full text-sm bg-white/20 text-white">{{ selectedRecipe.cuisine }}</span>
                <span class="px-3 py-1 rounded-full text-sm bg-white/20 text-white">{{ selectedRecipe.taste }}</span>
              </div>
            </div>
          </div>

          <!-- 弹窗内容 -->
          <div class="flex-1 overflow-y-auto p-6">
            <!-- 基本信息 -->
            <div class="flex items-center gap-6 mb-6 pb-6 border-b border-white/10">
              <div class="flex items-center gap-2">
                <Clock class="w-5 h-5 text-amber-400" />
                <span class="text-white/70">{{ selectedRecipe.time }}分钟</span>
              </div>
              <div class="flex items-center gap-2">
                <ChefHat class="w-5 h-5 text-orange-400" />
                <span class="text-white/70">{{ getDifficultyText(selectedRecipe.difficulty) }}</span>
              </div>
            </div>

            <!-- 食材清单 -->
            <div class="mb-6">
              <h3 class="text-lg font-semibold text-white mb-3">食材清单</h3>
              <div class="grid grid-cols-2 gap-2">
                <div
                  v-for="ing in selectedRecipe.ingredients"
                  :key="ing.name"
                  class="flex items-center gap-2 p-2 glass rounded-lg"
                >
                  <div class="w-2 h-2 rounded-full" :class="ing.owned ? 'bg-emerald-400' : 'bg-white/30'"></div>
                  <span class="text-white/70 text-sm">{{ ing.name }}</span>
                  <span class="text-white/40 text-sm ml-auto">{{ ing.quantity }}</span>
                </div>
              </div>
            </div>

            <!-- 烹饪步骤 -->
            <div>
              <h3 class="text-lg font-semibold text-white mb-3">烹饪步骤</h3>
              <div class="space-y-3">
                <div
                  v-for="(step, index) in selectedRecipe.steps"
                  :key="index"
                  class="flex gap-3 p-3 glass rounded-xl"
                >
                  <span class="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 text-sm font-bold flex items-center justify-center flex-shrink-0">
                    {{ index + 1 }}
                  </span>
                  <p class="text-white/70 text-sm leading-relaxed">{{ step }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 弹窗底部 -->
          <div class="p-4 border-t border-white/10 flex justify-between">
            <button
              @click="regenerateVariant(selectedRecipe)"
              class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium hover:shadow-lg hover:shadow-amber-500/25 transition-all flex items-center gap-2"
            >
              <RotateCcw class="w-4 h-4" />
              重新生成变体
            </button>
            <button
              @click="closeDetailModal"
              class="px-5 py-2.5 rounded-xl glass text-white/70 hover:text-white transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.glass-card {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.glass-strong {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.glass {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.input-glass {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: white;
}

.input-glass:focus {
  outline: none;
  border-color: rgba(168, 85, 247, 0.5);
}

.btn-primary {
  background: linear-gradient(135deg, #a855f7, #7c3aed);
  color: white;
  font-weight: 500;
}

.btn-primary:hover {
  background: linear-gradient(135deg, #b465f9, #8b5cf6);
  box-shadow: 0 0 20px rgba(168, 85, 247, 0.4);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.animate-fade-in-up {
  animation: fadeInUp 0.3s ease;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-down {
  animation: fadeInDown 0.3s ease;
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
