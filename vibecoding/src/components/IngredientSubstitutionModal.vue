<script setup>
import { ref, computed, watch } from 'vue'
import { useIngredientSubstitutionStore } from '@/stores/ingredientSubstitution.js'
import { useUnifiedPreferenceStore } from '@/stores/unifiedPreference.js'
import { X, ChefHat, Scale, ShoppingCart, Leaf, AlertCircle, Flame, Clock, Sparkles, Check } from 'lucide-vue-next'

const props = defineProps({
  show: Boolean,
  ingredient: Object,
  recipeId: String,
})

const emit = defineEmits(['close', 'select'])

const subStore = useIngredientSubstitutionStore()
const unifiedStore = useUnifiedPreferenceStore()

// 状态
const loading = ref(false)
const alternatives = ref([])
const selectedAlt = ref(null)
const showCookingGuide = ref(false)

// 筛选选项
const filters = ref({
  showPlantBased: true,
  showAllergenFriendly: true,
  minAvailability: 50,
})

// 获取替代方案
watch(() => props.ingredient, async (newIng) => {
  if (newIng?.id) {
    loading.value = true
    // 获取个性化推荐
    const options = unifiedStore.getPersonalizedSubstitutions(newIng.id, {
      maxResults: 6,
      considerAvailability: true,
    })
    alternatives.value = options
    selectedAlt.value = null
    showCookingGuide.value = false
    loading.value = false
  }
}, { immediate: true })

// 过滤后的替代方案
const filteredAlternatives = computed(() => {
  return alternatives.value.filter(alt => {
    if (!filters.value.showPlantBased && alt.tags?.includes('vegan')) {
      return false
    }
    if (alt.scores?.availability < filters.value.minAvailability) {
      return false
    }
    return true
  })
})

// 获取风味相似度颜色
function getFlavorColor(score) {
  if (score >= 80) return 'text-green-500'
  if (score >= 60) return 'text-yellow-500'
  return 'text-orange-500'
}

// 获取质地匹配颜色
function getTextureColor(score) {
  if (score >= 80) return 'text-green-500'
  if (score >= 60) return 'text-yellow-500'
  return 'text-orange-500'
}

// 获取可获得性标签
function getAvailabilityLabel(score) {
  if (score >= 90) return '极易获得'
  if (score >= 70) return '容易获得'
  if (score >= 50) return '一般'
  return '较难获得'
}

// 选择替代方案
function selectAlternative(alt) {
  selectedAlt.value = alt
  showCookingGuide.value = true
}

// 确认使用替代方案
function confirmSubstitution() {
  if (!selectedAlt.value) return
  
  // 记录选择
  unifiedStore.recordSubstitutionChoice(
    props.ingredient.id,
    selectedAlt.value.id,
    { recipeId: props.recipeId }
  )
  
  emit('select', {
    original: props.ingredient,
    substitute: selectedAlt.value,
    cookingAdjustment: selectedAlt.value.cookingAdjustment,
  })
  
  emit('close')
}

// 获取用量比例显示
function getRatioDisplay(ratio) {
  if (ratio === 1) return '1:1 等量替换'
  if (ratio > 1) return `1:${ratio} 增量使用`
  return `1:${ratio} 减量使用`
}

// 获取烹饪调整建议
function getCookingTips(adjustment) {
  const tips = []
  
  if (adjustment.heat !== undefined) {
    const heatText = adjustment.heat > 0 ? '提高' : '降低'
    tips.push(`${heatText}火力`)
  }
  
  if (adjustment.time) {
    const timeText = adjustment.time > 0 ? '延长' : '缩短'
    tips.push(`${timeText}${Math.abs(adjustment.time)}分钟`)
  }
  
  if (adjustment.seasoning) {
    tips.push(adjustment.seasoning)
  }
  
  return tips
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" @click.self="emit('close')">
        <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <!-- 头部 -->
          <div class="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gradient-to-r from-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-900">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white">
                <Sparkles class="w-6 h-6" />
              </div>
              <div>
                <h2 class="text-xl font-bold text-gray-900 dark:text-white">
                  智能食材替代
                </h2>
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  为 "{{ ingredient?.name }}" 寻找最佳替代方案
                </p>
              </div>
            </div>
            <button 
              @click="emit('close')"
              class="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <X class="w-5 h-5 text-gray-500" />
            </button>
          </div>
          
          <!-- 内容区 -->
          <div class="flex-1 overflow-y-auto p-6">
            <!-- 加载状态 -->
            <div v-if="loading" class="flex flex-col items-center justify-center py-12">
              <div class="w-12 h-12 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin"></div>
              <p class="mt-4 text-gray-600 dark:text-gray-400">正在分析最佳替代方案...</p>
            </div>
            
            <!-- 替代方案列表 -->
            <div v-else-if="!showCookingGuide" class="space-y-4">
              <!-- 筛选器 -->
              <div class="flex flex-wrap gap-3 mb-4">
                <label class="flex items-center gap-2 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 rounded-full cursor-pointer">
                  <input 
                    v-model="filters.showPlantBased" 
                    type="checkbox"
                    class="w-4 h-4 text-green-500 rounded focus:ring-green-500"
                  >
                  <Leaf class="w-4 h-4 text-green-600" />
                  <span class="text-sm text-green-700 dark:text-green-400">植物基</span>
                </label>
                <label class="flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 rounded-full cursor-pointer">
                  <input 
                    v-model="filters.showAllergenFriendly" 
                    type="checkbox"
                    class="w-4 h-4 text-blue-500 rounded focus:ring-blue-500"
                  >
                  <AlertCircle class="w-4 h-4 text-blue-600" />
                  <span class="text-sm text-blue-700 dark:text-blue-400">过敏原友好</span>
                </label>
              </div>
              
              <!-- 替代卡片 -->
              <div class="grid gap-3">
                <div
                  v-for="alt in filteredAlternatives"
                  :key="alt.id"
                  @click="selectAlternative(alt)"
                  class="group p-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 hover:border-orange-400 dark:hover:border-orange-500 cursor-pointer transition-all hover:shadow-lg bg-white dark:bg-gray-800"
                  :class="{ 'border-orange-500 bg-orange-50 dark:bg-orange-900/20': selectedAlt?.id === alt.id }"
                >
                  <div class="flex items-start justify-between">
                    <div class="flex-1">
                      <div class="flex items-center gap-2 mb-2">
                        <h3 class="font-bold text-lg text-gray-900 dark:text-white">
                          {{ alt.name }}
                        </h3>
                        <span 
                          v-if="alt.tags?.includes('vegan')"
                          class="px-2 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 text-xs rounded-full"
                        >
                          植物基
                        </span>
                        <span 
                          v-if="alt.personalized"
                          class="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400 text-xs rounded-full"
                        >
                          个性化推荐
                        </span>
                      </div>
                      
                      <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        {{ alt.note }}
                      </p>
                      
                      <!-- 评分指标 -->
                      <div class="flex flex-wrap gap-4 text-sm">
                        <div class="flex items-center gap-1.5">
                          <ChefHat class="w-4 h-4 text-gray-400" />
                          <span class="text-gray-600 dark:text-gray-400">风味</span>
                          <span :class="getFlavorColor(alt.scores?.flavor)" class="font-semibold">
                            {{ alt.scores?.flavor }}%
                          </span>
                        </div>
                        <div class="flex items-center gap-1.5">
                          <Scale class="w-4 h-4 text-gray-400" />
                          <span class="text-gray-600 dark:text-gray-400">质地</span>
                          <span :class="getTextureColor(alt.scores?.texture)" class="font-semibold">
                            {{ alt.scores?.texture }}%
                          </span>
                        </div>
                        <div class="flex items-center gap-1.5">
                          <ShoppingCart class="w-4 h-4 text-gray-400" />
                          <span class="text-gray-600 dark:text-gray-400">可获得</span>
                          <span class="font-semibold text-blue-600 dark:text-blue-400">
                            {{ getAvailabilityLabel(alt.scores?.availability) }}
                          </span>
                        </div>
                      </div>
                      
                      <!-- 推荐理由 -->
                      <div v-if="alt.reasons?.length" class="mt-3 flex flex-wrap gap-2">
                        <span
                          v-for="reason in alt.reasons"
                          :key="reason"
                          class="px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs rounded-lg"
                        >
                          {{ reason }}
                        </span>
                      </div>
                    </div>
                    
                    <!-- 用量比例 -->
                    <div class="text-right ml-4">
                      <div class="text-2xl font-bold text-orange-600 dark:text-orange-400">
                        {{ alt.ratio }}x
                      </div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">
                        用量比例
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 烹饪参数调整指南 -->
            <div v-else-if="selectedAlt" class="space-y-6">
              <button 
                @click="showCookingGuide = false"
                class="text-sm text-orange-600 hover:text-orange-700 flex items-center gap-1"
              >
                ← 返回替代方案
              </button>
              
              <div class="text-center">
                <div class="inline-flex items-center gap-4 mb-4">
                  <div class="text-center">
                    <div class="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-2xl mb-2">
                      {{ ingredient?.name?.[0] }}
                    </div>
                    <span class="text-sm text-gray-600 dark:text-gray-400">{{ ingredient?.name }}</span>
                  </div>
                  <div class="text-2xl text-gray-400">→</div>
                  <div class="text-center">
                    <div class="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-2xl mb-2">
                      {{ selectedAlt.name[0] }}
                    </div>
                    <span class="text-sm font-medium text-orange-600 dark:text-orange-400">{{ selectedAlt.name }}</span>
                  </div>
                </div>
                
                <p class="text-lg font-medium text-gray-900 dark:text-white">
                  {{ getRatioDisplay(selectedAlt.ratio) }}
                </p>
              </div>
              
              <!-- 调整指南 -->
              <div class="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-5">
                <h3 class="font-bold text-amber-900 dark:text-amber-400 flex items-center gap-2 mb-4">
                  <Flame class="w-5 h-5" />
                  烹饪参数调整指南
                </h3>
                
                <div v-if="selectedAlt.cookingAdjustment" class="space-y-3">
                  <div v-if="selectedAlt.cookingAdjustment.heat !== undefined" class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg bg-white dark:bg-gray-800 flex items-center justify-center">
                      <Flame class="w-4 h-4 text-orange-500" />
                    </div>
                    <div>
                      <span class="text-sm text-gray-600 dark:text-gray-400">火力调整</span>
                      <p class="font-medium text-gray-900 dark:text-white">
                        {{ selectedAlt.cookingAdjustment.heat > 0 ? '提高' : '降低' }}火力
                      </p>
                    </div>
                  </div>
                  
                  <div v-if="selectedAlt.cookingAdjustment.time" class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg bg-white dark:bg-gray-800 flex items-center justify-center">
                      <Clock class="w-4 h-4 text-blue-500" />
                    </div>
                    <div>
                      <span class="text-sm text-gray-600 dark:text-gray-400">时间调整</span>
                      <p class="font-medium text-gray-900 dark:text-white">
                        {{ selectedAlt.cookingAdjustment.time > 0 ? '延长' : '缩短' }}{{ Math.abs(selectedAlt.cookingAdjustment.time) }}分钟
                      </p>
                    </div>
                  </div>
                  
                  <div v-if="selectedAlt.cookingAdjustment.seasoning" class="flex items-start gap-3">
                    <div class="w-8 h-8 rounded-lg bg-white dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                      <Sparkles class="w-4 h-4 text-purple-500" />
                    </div>
                    <div>
                      <span class="text-sm text-gray-600 dark:text-gray-400">调味建议</span>
                      <p class="font-medium text-gray-900 dark:text-white">
                        {{ selectedAlt.cookingAdjustment.seasoning }}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div v-else class="text-gray-600 dark:text-gray-400 text-sm">
                  此替代方案无需特殊调整，可直接替换使用
                </div>
              </div>
              
              <!-- 额外提示 -->
              <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                <h4 class="font-medium text-blue-900 dark:text-blue-400 flex items-center gap-2 mb-2">
                  <AlertCircle class="w-4 h-4" />
                  温馨提示
                </h4>
                <ul class="text-sm text-blue-800 dark:text-blue-300 space-y-1 list-disc list-inside">
                  <li>首次使用建议先小量试做</li>
                  <li>根据实际口感微调调味</li>
                  <li>记录您的调整，下次会自动优化推荐</li>
                </ul>
              </div>
            </div>
          </div>
          
          <!-- 底部按钮 -->
          <div class="p-6 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3 bg-gray-50 dark:bg-gray-900">
            <button 
              v-if="!showCookingGuide"
              @click="emit('close')"
              class="px-5 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              取消
            </button>
            <button 
              v-if="showCookingGuide"
              @click="confirmSubstitution"
              class="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-medium rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all flex items-center gap-2 shadow-lg shadow-orange-500/30"
            >
              <Check class="w-5 h-5" />
              确认使用此方案
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
