<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useShoppingListStore } from '@/stores/shoppingList.js'
import { useUnifiedPreferenceStore } from '@/stores/unifiedPreference.js'
import { useRecipesStore } from '@/stores/recipes.js'
import ShoppingList from '@/components/ShoppingList.vue'
import { 
  ShoppingCart, Plus, Trash2, ChevronRight, 
  CheckCircle2, Clock, Sparkles, ArrowLeft
} from 'lucide-vue-next'

const router = useRouter()
const listStore = useShoppingListStore()
const unifiedStore = useUnifiedPreferenceStore()
const recipesStore = useRecipesStore()

// 状态
const showListPanel = ref(false)
const selectedRecipes = ref([])
const showRecipeSelector = ref(false)

// 计算属性
const shoppingLists = computed(() => listStore.shoppingLists)
const currentList = computed(() => listStore.currentList)

// 模拟菜谱数据（实际应从recipesStore获取）
const availableRecipes = computed(() => {
  return recipesStore.recipes.map(r => ({
    id: r.id,
    name: r.name,
    image: r.image,
    ingredients: r.ingredients || [],
  }))
})

// 创建新清单
function createNewList() {
  if (selectedRecipes.value.length === 0) {
    showRecipeSelector.value = true
    return
  }
  
  const result = unifiedStore.generateSmartShoppingList(selectedRecipes.value, {
    name: `购物清单 ${new Date().toLocaleDateString('zh-CN')}`,
  })
  
  showListPanel.value = true
  selectedRecipes.value = []
  showRecipeSelector.value = false
}

// 从现有清单继续
function continueList(listId) {
  listStore.switchToList(listId)
  showListPanel.value = true
}

// 删除清单
function deleteList(listId, event) {
  event.stopPropagation()
  if (confirm('确定要删除这个购物清单吗？')) {
    listStore.deleteShoppingList(listId)
  }
}

// 切换菜谱选择
function toggleRecipeSelection(recipe) {
  const index = selectedRecipes.value.findIndex(r => r.id === recipe.id)
  if (index === -1) {
    selectedRecipes.value.push(recipe)
  } else {
    selectedRecipes.value.splice(index, 1)
  }
}

// 格式化日期
function formatDate(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  
  if (diff < 24 * 60 * 60 * 1000) {
    return '今天'
  } else if (diff < 48 * 60 * 60 * 1000) {
    return '昨天'
  }
  
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

// 获取清单状态颜色
function getStatusColor(status) {
  const colors = {
    active: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    completed: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    archived: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  }
  return colors[status] || colors.active
}

// 获取清单状态文本
function getStatusText(status) {
  const texts = {
    active: '进行中',
    completed: '已完成',
    archived: '已归档',
  }
  return texts[status] || status
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
    <!-- 头部 -->
    <header class="bg-white dark:bg-gray-900 shadow-sm sticky top-0 z-10">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button 
            @click="router.back()"
            class="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
          >
            <ArrowLeft class="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white">
              <ShoppingCart class="w-5 h-5" />
            </div>
            <div>
              <h1 class="font-bold text-xl text-gray-900 dark:text-white">智能购物清单</h1>
              <p class="text-xs text-gray-500 dark:text-gray-400">基于菜谱自动生成，按超市动线优化</p>
            </div>
          </div>
        </div>
        
        <button
          @click="createNewList"
          class="px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors flex items-center gap-2"
        >
          <Plus class="w-4 h-4" />
          新建清单
        </button>
      </div>
    </header>
    
    <!-- 主内容 -->
    <main class="max-w-4xl mx-auto px-4 py-6">
      <!-- 快速操作卡片 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div 
          @click="showRecipeSelector = true"
          class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div class="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Plus class="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 class="font-bold text-gray-900 dark:text-white mb-1">从菜谱创建</h3>
          <p class="text-sm text-gray-500 dark:text-gray-400">选择菜谱自动生成购物清单</p>
        </div>
        
        <div 
          v-if="currentList"
          @click="showListPanel = true"
          class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div class="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <ShoppingCart class="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <h3 class="font-bold text-gray-900 dark:text-white mb-1">继续当前清单</h3>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ currentList.name }}</p>
        </div>
        
        <div class="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-6">
          <div class="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-4">
            <Sparkles class="w-6 h-6 text-amber-600 dark:text-amber-400" />
          </div>
          <h3 class="font-bold text-gray-900 dark:text-white mb-1">智能推荐</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400">基于您的购买历史优化推荐</p>
        </div>
      </div>
      
      <!-- 购物清单列表 -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 class="font-bold text-gray-900 dark:text-white">我的购物清单</h2>
          <span class="text-sm text-gray-500 dark:text-gray-400">
            共 {{ shoppingLists.length }} 个清单
          </span>
        </div>
        
        <div v-if="shoppingLists.length > 0" class="divide-y divide-gray-200 dark:divide-gray-700">
          <div
            v-for="list in shoppingLists"
            :key="list.id"
            @click="continueList(list.id)"
            class="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors group"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-4">
                <div 
                  class="w-12 h-12 rounded-xl flex items-center justify-center"
                  :class="list.status === 'completed' ? 'bg-gray-100 dark:bg-gray-800' : 'bg-green-100 dark:bg-green-900/30'"
                >
                  <ShoppingCart 
                    class="w-6 h-6"
                    :class="list.status === 'completed' ? 'text-gray-400' : 'text-green-600 dark:text-green-400'"
                  />
                </div>
                <div>
                  <h3 class="font-medium text-gray-900 dark:text-white">{{ list.name }}</h3>
                  <div class="flex items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400">
                    <span class="flex items-center gap-1">
                      <Clock class="w-3.5 h-3.5" />
                      {{ formatDate(list.createdAt) }}
                    </span>
                    <span>{{ list.items?.length || 0 }} 项物品</span>
                    <span 
                      class="px-2 py-0.5 rounded-full text-xs"
                      :class="getStatusColor(list.status)"
                    >
                      {{ getStatusText(list.status) }}
                    </span>
                  </div>
                </div>
              </div>
              
              <div class="flex items-center gap-2">
                <button
                  @click="deleteList(list.id, $event)"
                  class="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
                <ChevronRight class="w-5 h-5 text-gray-400" />
              </div>
            </div>
            
            <!-- 进度条 -->
            <div v-if="list.status === 'active'" class="mt-3">
              <div class="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  class="h-full bg-green-500 rounded-full transition-all"
                  :style="{ width: `${(list.items?.filter(i => i.checked).length / list.items?.length) * 100 || 0}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-else class="p-12 text-center">
          <ShoppingCart class="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 class="font-medium text-gray-900 dark:text-white mb-2">还没有购物清单</h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">从菜谱页面选择菜谱，自动生成购物清单</p>
          <button
            @click="showRecipeSelector = true"
            class="px-6 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
          >
            创建第一个清单
          </button>
        </div>
      </div>
      
      <!-- 使用提示 -->
      <div class="mt-8 bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6">
        <h3 class="font-bold text-blue-900 dark:text-blue-400 flex items-center gap-2 mb-3">
          <Sparkles class="w-5 h-5" />
          智能购物清单功能
        </h3>
        <ul class="space-y-2 text-sm text-blue-800 dark:text-blue-300">
          <li class="flex items-start gap-2">
            <CheckCircle2 class="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>勾选菜谱后自动聚合去重生成采购清单</span>
          </li>
          <li class="flex items-start gap-2">
            <CheckCircle2 class="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>按超市动线智能排序：生鲜→冷藏→干货→调味→日用品</span>
          </li>
          <li class="flex items-start gap-2">
            <CheckCircle2 class="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>支持语音/手势快速修正数量、添加个性化备注</span>
          </li>
          <li class="flex items-start gap-2">
            <CheckCircle2 class="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>一键生成适配微信小程序的数字化卡片输出</span>
          </li>
        </ul>
      </div>
    </main>
    
    <!-- 购物清单侧边栏 -->
    <ShoppingList 
      :show="showListPanel" 
      @close="showListPanel = false"
    />
    
    <!-- 菜谱选择器弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showRecipeSelector" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col">
            <div class="p-6 border-b border-gray-200 dark:border-gray-800">
              <h2 class="font-bold text-xl text-gray-900 dark:text-white">选择菜谱</h2>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                选择要购买食材的菜谱（已选 {{ selectedRecipes.length }} 个）
              </p>
            </div>
            
            <div class="flex-1 overflow-y-auto p-4">
              <div v-if="availableRecipes.length > 0" class="space-y-3">
                <div
                  v-for="recipe in availableRecipes"
                  :key="recipe.id"
                  @click="toggleRecipeSelection(recipe)"
                  class="p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-4"
                  :class="selectedRecipes.find(r => r.id === recipe.id) 
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-green-300'"
                >
                  <div class="w-16 h-16 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                    <img v-if="recipe.image" :src="recipe.image" class="w-full h-full object-cover">
                    <span v-else class="text-2xl">🍽️</span>
                  </div>
                  <div class="flex-1">
                    <h3 class="font-medium text-gray-900 dark:text-white">{{ recipe.name }}</h3>
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                      {{ recipe.ingredients?.length || 0 }} 种食材
                    </p>
                  </div>
                  <div 
                    class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                    :class="selectedRecipes.find(r => r.id === recipe.id) 
                      ? 'bg-green-500 border-green-500' 
                      : 'border-gray-300 dark:border-gray-600'"
                  >
                    <Check v-if="selectedRecipes.find(r => r.id === recipe.id)" class="w-4 h-4 text-white" />
                  </div>
                </div>
              </div>
              
              <div v-else class="text-center py-12">
                <p class="text-gray-500 dark:text-gray-400">暂无可用菜谱</p>
                <p class="text-sm text-gray-400 dark:text-gray-500 mt-1">先去生成一些菜谱吧</p>
              </div>
            </div>
            
            <div class="p-6 border-t border-gray-200 dark:border-gray-800 flex gap-3">
              <button
                @click="showRecipeSelector = false"
                class="flex-1 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              >
                取消
              </button>
              <button
                @click="createNewList"
                :disabled="selectedRecipes.length === 0"
                class="flex-1 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                生成清单
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
