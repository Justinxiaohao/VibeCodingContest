<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useRecipeCollectionStore } from '@/stores/recipeCollection.js'
import { Heart, ArrowLeft, Search, SlidersHorizontal, Clock, ChefHat, Star, Trash2, ExternalLink } from 'lucide-vue-next'

const router = useRouter()
const collectionStore = useRecipeCollectionStore()

// 搜索关键词
const searchQuery = ref('')

// 筛选条件
const filterDifficulty = ref('all')
const filterCuisine = ref('all')
const showFilters = ref(false)

// 返回主页
function goBack() {
  router.push('/')
}

// 查看菜谱详情
function viewRecipe(recipe) {
  selectedRecipe.value = recipe
  showDetailModal.value = true
}

// 取消收藏
function removeFavorite(recipeId) {
  const recipe = collectionStore.favorites.find(f => f.id === recipeId)
  if (recipe) {
    collectionStore.toggleFavorite(recipe)
  }
}

// 筛选后的收藏列表
const filteredFavorites = computed(() => {
  let result = [...collectionStore.favorites]
  
  // 搜索筛选
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(r => 
      r.name.toLowerCase().includes(query) ||
      r.tags?.some(t => t.toLowerCase().includes(query))
    )
  }
  
  // 难度筛选
  if (filterDifficulty.value !== 'all') {
    result = result.filter(r => r.difficulty === filterDifficulty.value)
  }
  
  // 菜系筛选
  if (filterCuisine.value !== 'all') {
    result = result.filter(r => r.cuisine === filterCuisine.value)
  }
  
  return result
})

// 难度选项
const difficultyOptions = [
  { id: 'all', name: '全部难度' },
  { id: 'easy', name: '新手友好' },
  { id: 'medium', name: '家常菜' },
  { id: 'hard', name: '大厨级' }
]

// 菜系选项
const cuisineOptions = [
  { id: 'all', name: '全部菜系' },
  { id: '中餐', name: '中餐' },
  { id: '川菜', name: '川菜' },
  { id: '粤菜', name: '粤菜' },
  { id: '西餐', name: '西餐' },
  { id: '日料', name: '日料' },
  { id: '韩料', name: '韩料' }
]

// 获取难度文本
function getDifficultyText(difficulty) {
  const texts = {
    easy: '新手友好',
    medium: '家常菜',
    hard: '大厨级'
  }
  return texts[difficulty] || difficulty
}

// 详情弹窗
const showDetailModal = ref(false)
const selectedRecipe = ref(null)

// 关闭详情弹窗
function closeDetailModal() {
  showDetailModal.value = false
  selectedRecipe.value = null
}
</script>

<template>
  <div class="min-h-screen bg-[#0a0a0f]">
    <!-- 背景装饰 -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-0 right-0 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px]"></div>
      <div class="absolute bottom-0 left-0 w-80 h-80 bg-rose-600/15 rounded-full blur-[100px]"></div>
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
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center">
              <Heart class="w-5 h-5 text-white" fill="currentColor" />
            </div>
            <div>
              <h1 class="text-xl font-bold text-white">我的收藏</h1>
              <p class="text-xs text-white/50">{{ collectionStore.favoritesCount }} 道收藏食谱</p>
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
              placeholder="搜索收藏食谱..."
              class="input-glass w-64 h-10 pl-10 pr-4 rounded-xl text-sm"
            />
          </div>
          <button
            @click="showFilters = !showFilters"
            class="w-10 h-10 rounded-xl glass flex items-center justify-center hover:bg-white/10 transition-colors"
            :class="{ 'bg-white/10': showFilters }"
          >
            <SlidersHorizontal class="w-4 h-4 text-white/70" />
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
            <label class="text-sm text-white/50">难度：</label>
            <select v-model="filterDifficulty" class="input-glass h-9 px-3 rounded-lg text-sm">
              <option v-for="opt in difficultyOptions" :key="opt.id" :value="opt.id">
                {{ opt.name }}
              </option>
            </select>
          </div>
          <div class="flex items-center gap-3">
            <label class="text-sm text-white/50">菜系：</label>
            <select v-model="filterCuisine" class="input-glass h-9 px-3 rounded-lg text-sm">
              <option v-for="opt in cuisineOptions" :key="opt.id" :value="opt.id">
                {{ opt.name }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- 主要内容 -->
      <main class="max-w-7xl mx-auto px-8 py-8">
        <!-- 空状态 -->
        <div v-if="collectionStore.favorites.length === 0" class="text-center py-20">
          <div class="w-24 h-24 rounded-full glass flex items-center justify-center mx-auto mb-6">
            <Heart class="w-12 h-12 text-white/30" />
          </div>
          <h3 class="text-xl font-semibold text-white/70 mb-2">还没有收藏任何食谱</h3>
          <p class="text-white/40 mb-6">去生成食谱并收藏你喜欢的菜品</p>
          <button
            @click="$router.push('/select')"
            class="btn-primary px-6 py-3 rounded-xl"
          >
            去生成食谱
          </button>
        </div>

        <!-- 收藏网格 -->
        <div v-else-if="filteredFavorites.length > 0" class="grid grid-cols-4 gap-5">
          <div
            v-for="recipe in filteredFavorites"
            :key="recipe.id"
            class="glass-card rounded-2xl overflow-hidden group hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300"
          >
            <!-- 封面 -->
            <div 
              class="h-40 relative overflow-hidden"
              :class="`bg-gradient-to-br ${recipe.coverColor || 'from-purple-400 to-violet-400'}`"
            >
              <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
              <div class="absolute top-3 right-3 flex gap-2">
                <button
                  @click.stop="removeFavorite(recipe.id)"
                  class="w-8 h-8 rounded-full bg-black/30 flex items-center justify-center hover:bg-rose-500/80 transition-colors"
                >
                  <Trash2 class="w-4 h-4 text-white" />
                </button>
              </div>
              <div class="absolute bottom-3 left-3 right-3">
                <div class="flex items-center gap-2 mb-2">
                  <span 
                    class="px-2 py-0.5 rounded-full text-xs font-medium bg-black/30 text-white"
                  >
                    {{ getDifficultyText(recipe.difficulty) }}
                  </span>
                  <span class="px-2 py-0.5 rounded-full text-xs font-medium bg-black/30 text-white">
                    {{ recipe.cuisine }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 内容 -->
            <div class="p-4">
              <h3 class="text-lg font-semibold text-white mb-2 group-hover:text-purple-300 transition-colors">{{ recipe.name }}</h3>
              
              <div class="flex items-center gap-4 text-sm text-white/50 mb-3">
                <span class="flex items-center gap-1">
                  <Clock class="w-4 h-4" />
                  {{ recipe.time }}分钟
                </span>
                <span class="flex items-center gap-1">
                  <ChefHat class="w-4 h-4" />
                  {{ recipe.ingredients?.length || 0 }}种食材
                </span>
              </div>

              <div class="flex flex-wrap gap-1.5 mb-4">
                <span
                  v-for="tag in recipe.tags?.slice(0, 3)"
                  :key="tag"
                  class="px-2 py-1 rounded-lg text-xs bg-white/5 text-white/60"
                >
                  {{ tag }}
                </span>
              </div>

              <button
                @click="viewRecipe(recipe)"
                class="w-full py-2.5 rounded-xl glass text-white/70 hover:text-white hover:bg-purple-500/20 transition-all flex items-center justify-center gap-2"
              >
                <ExternalLink class="w-4 h-4" />
                查看详情
              </button>
            </div>
          </div>
        </div>

        <!-- 无筛选结果 -->
        <div v-else class="text-center py-20">
          <Search class="w-16 h-16 text-white/20 mx-auto mb-4" />
          <p class="text-white/50">没有找到匹配的收藏食谱</p>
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
                <Clock class="w-5 h-5 text-purple-400" />
                <span class="text-white/70">{{ selectedRecipe.time }}分钟</span>
              </div>
              <div class="flex items-center gap-2">
                <ChefHat class="w-5 h-5 text-violet-400" />
                <span class="text-white/70">{{ getDifficultyText(selectedRecipe.difficulty) }}</span>
              </div>
              <div class="flex items-center gap-2">
                <Star class="w-5 h-5 text-amber-400" />
                <span class="text-white/70">{{ collectionStore.getRecipeReview(selectedRecipe.id)?.rating || '未评分' }}</span>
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
                  <span class="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 text-sm font-bold flex items-center justify-center flex-shrink-0">
                    {{ index + 1 }}
                  </span>
                  <p class="text-white/70 text-sm leading-relaxed">{{ step }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 弹窗底部 -->
          <div class="p-4 border-t border-white/10 flex justify-end gap-3">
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
