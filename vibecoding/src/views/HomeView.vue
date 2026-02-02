<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useRecipeCollectionStore } from '@/stores/recipeCollection.js'
import { useRecipesStore } from '@/stores/recipes.js'
import { Sparkles, ChefHat, Heart, History, ArrowRight, Flame, Star, Clock, Zap } from 'lucide-vue-next'

const router = useRouter()
const collectionStore = useRecipeCollectionStore()
const recipesStore = useRecipesStore()

// 统计数据
const stats = computed(() => ({
  favorites: collectionStore.favoritesCount,
  history: collectionStore.historyCount,
  generated: recipesStore.recipes.length
}))

// 最近收藏的食谱（最多3个）
const recentFavorites = computed(() => {
  return collectionStore.favorites.slice(0, 3)
})

// 最近的历史记录（最多3个）
const recentHistory = computed(() => {
  return collectionStore.browsingHistory.slice(0, 3)
})

// 跳转到食材选择页面
function goToGenerate() {
  router.push('/select')
}

// 跳转到收藏页面
function goToFavorites() {
  router.push('/favorites')
}

// 跳转到历史页面
function goToHistory() {
  router.push('/history')
}

// 查看菜谱详情
function viewRecipe(recipe) {
  // 跳转到食谱页面并滚动到对应位置
  router.push('/recipes')
}

// 获取难度颜色
function getDifficultyColor(difficulty) {
  const colors = {
    easy: 'from-emerald-400 to-teal-400',
    medium: 'from-amber-400 to-orange-400',
    hard: 'from-rose-400 to-red-400'
  }
  return colors[difficulty] || colors.easy
}
</script>

<template>
  <div class="min-h-screen bg-[#0a0a0f] overflow-hidden">
    <!-- 背景装饰 -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px]"></div>
      <div class="absolute bottom-0 right-1/4 w-80 h-80 bg-violet-600/15 rounded-full blur-[100px]"></div>
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[150px]"></div>
    </div>

    <div class="relative z-10">
      <!-- 顶部导航 -->
      <header class="px-8 py-6 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/25">
            <ChefHat class="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 class="text-2xl font-bold text-white">FridgeChef</h1>
            <p class="text-sm text-white/50">AI 智能食谱助手</p>
          </div>
        </div>

        <!-- 统计信息 -->
        <div class="flex items-center gap-6">
          <div class="text-center">
            <p class="text-2xl font-bold text-purple-400">{{ stats.favorites }}</p>
            <p class="text-xs text-white/40">收藏</p>
          </div>
          <div class="w-px h-10 bg-white/10"></div>
          <div class="text-center">
            <p class="text-2xl font-bold text-violet-400">{{ stats.history }}</p>
            <p class="text-xs text-white/40">历史</p>
          </div>
        </div>
      </header>

      <!-- 主要内容区 -->
      <main class="max-w-6xl mx-auto px-8 py-8">
        <!-- AI生成入口 -->
        <section class="mb-12">
          <div class="glass-card rounded-3xl p-8 relative overflow-hidden group cursor-pointer hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-500"
               @click="goToGenerate">
            <!-- 背景渐变 -->
            <div class="absolute inset-0 bg-gradient-to-r from-purple-600/20 via-violet-600/20 to-indigo-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <div class="relative flex items-center justify-between">
              <div class="flex-1">
                <div class="flex items-center gap-3 mb-4">
                  <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform duration-300">
                    <Sparkles class="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h2 class="text-3xl font-bold text-white">AI 智能食谱生成</h2>
                    <p class="text-white/50 mt-1">输入食材，一键生成个性化菜谱</p>
                  </div>
                </div>
                
                <div class="flex items-center gap-4 mt-6">
                  <div class="flex items-center gap-2 px-4 py-2 glass rounded-full text-sm text-white/70">
                    <Flame class="w-4 h-4 text-orange-400" />
                    <span>智能口味匹配</span>
                  </div>
                  <div class="flex items-center gap-2 px-4 py-2 glass rounded-full text-sm text-white/70">
                    <Clock class="w-4 h-4 text-blue-400" />
                    <span>烹饪时间规划</span>
                  </div>
                  <div class="flex items-center gap-2 px-4 py-2 glass rounded-full text-sm text-white/70">
                    <Zap class="w-4 h-4 text-yellow-400" />
                    <span>营养分析</span>
                  </div>
                </div>
              </div>
              
              <div class="w-20 h-20 rounded-full glass flex items-center justify-center group-hover:bg-purple-500/20 transition-colors duration-300">
                <ArrowRight class="w-10 h-10 text-purple-400 group-hover:translate-x-1 transition-transform duration-300" />
              </div>
            </div>
          </div>
        </section>

        <!-- 快捷入口网格 -->
        <div class="grid grid-cols-2 gap-6 mb-12">
          <!-- 收藏专区 -->
          <section class="glass-card rounded-2xl p-6 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300">
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center">
                  <Heart class="w-5 h-5 text-white" />
                </div>
                <h3 class="text-xl font-semibold text-white">已收藏食谱</h3>
              </div>
              <button 
                @click.stop="goToFavorites"
                class="text-sm text-white/50 hover:text-purple-400 transition-colors flex items-center gap-1"
              >
                查看全部
                <ArrowRight class="w-4 h-4" />
              </button>
            </div>

            <!-- 收藏卡片网格 -->
            <div v-if="recentFavorites.length > 0" class="grid grid-cols-3 gap-3">
              <div
                v-for="recipe in recentFavorites"
                :key="recipe.id"
                @click="viewRecipe(recipe)"
                class="glass rounded-xl p-4 cursor-pointer hover:bg-white/10 transition-all duration-300 group"
              >
                <div class="h-20 rounded-lg mb-3 overflow-hidden" :class="`bg-gradient-to-br ${recipe.coverColor || 'from-purple-400 to-violet-400'}`">
                  <div class="w-full h-full flex items-center justify-center">
                    <ChefHat class="w-8 h-8 text-white/50" />
                  </div>
                </div>
                <h4 class="text-sm font-medium text-white truncate group-hover:text-purple-300 transition-colors">{{ recipe.name }}</h4>
                <div class="flex items-center gap-2 mt-2">
                  <span class="text-xs text-white/40">{{ recipe.time }}分钟</span>
                  <Star class="w-3 h-3 text-amber-400" fill="currentColor" />
                </div>
              </div>
            </div>
            <div v-else class="text-center py-8">
              <Heart class="w-12 h-12 text-white/20 mx-auto mb-3" />
              <p class="text-white/40 text-sm">还没有收藏任何食谱</p>
            </div>
          </section>

          <!-- 历史记录 -->
          <section class="glass-card rounded-2xl p-6 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300">
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                  <History class="w-5 h-5 text-white" />
                </div>
                <h3 class="text-xl font-semibold text-white">历史记录</h3>
              </div>
              <button 
                @click.stop="goToHistory"
                class="text-sm text-white/50 hover:text-purple-400 transition-colors flex items-center gap-1"
              >
                查看全部
                <ArrowRight class="w-4 h-4" />
              </button>
            </div>

            <!-- 历史时间轴 -->
            <div v-if="recentHistory.length > 0" class="space-y-3">
              <div
                v-for="(recipe, index) in recentHistory"
                :key="recipe.id"
                @click="viewRecipe(recipe)"
                class="flex items-center gap-3 p-3 glass rounded-xl cursor-pointer hover:bg-white/10 transition-all duration-300 group"
              >
                <div class="w-12 h-12 rounded-lg flex-shrink-0 overflow-hidden" :class="`bg-gradient-to-br ${recipe.coverColor || 'from-purple-400 to-violet-400'}`">
                  <div class="w-full h-full flex items-center justify-center">
                    <ChefHat class="w-6 h-6 text-white/50" />
                  </div>
                </div>
                <div class="flex-1 min-w-0">
                  <h4 class="text-sm font-medium text-white truncate group-hover:text-purple-300 transition-colors">{{ recipe.name }}</h4>
                  <p class="text-xs text-white/40">{{ new Date(recipe.timestamp || Date.now()).toLocaleDateString('zh-CN') }}</p>
                </div>
                <div class="w-8 h-8 rounded-full glass flex items-center justify-center">
                  <ArrowRight class="w-4 h-4 text-white/40" />
                </div>
              </div>
            </div>
            <div v-else class="text-center py-8">
              <History class="w-12 h-12 text-white/20 mx-auto mb-3" />
              <p class="text-white/40 text-sm">暂无历史记录</p>
            </div>
          </section>
        </div>

        <!-- 功能特色展示 -->
        <section class="grid grid-cols-4 gap-4">
          <div class="glass rounded-2xl p-5 text-center hover:bg-white/5 transition-colors">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-3">
              <Zap class="w-6 h-6 text-white" />
            </div>
            <h4 class="text-white font-medium mb-1">智能营养分析</h4>
            <p class="text-xs text-white/40">卡路里、蛋白质、脂肪可视化</p>
          </div>
          
          <div class="glass rounded-2xl p-5 text-center hover:bg-white/5 transition-colors">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center mx-auto mb-3">
              <Heart class="w-6 h-6 text-white" />
            </div>
            <h4 class="text-white font-medium mb-1">过敏原检测</h4>
            <p class="text-xs text-white/40">自动识别并高亮警示</p>
          </div>
          
          <div class="glass rounded-2xl p-5 text-center hover:bg-white/5 transition-colors">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mx-auto mb-3">
              <Clock class="w-6 h-6 text-white" />
            </div>
            <h4 class="text-white font-medium mb-1">烹饪时间规划</h4>
            <p class="text-xs text-white/40">智能预估准备+烹饪时长</p>
          </div>
          
          <div class="glass rounded-2xl p-5 text-center hover:bg-white/5 transition-colors">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center mx-auto mb-3">
              <Sparkles class="w-6 h-6 text-white" />
            </div>
            <h4 class="text-white font-medium mb-1">个性化推荐</h4>
            <p class="text-xs text-white/40">基于偏好的智能匹配</p>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<style scoped>
.glass-card {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.glass {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
</style>