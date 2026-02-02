<script setup>
import { ref, computed, watch } from 'vue'
import { useShoppingListStore } from '@/stores/shoppingList.js'
import { useUnifiedPreferenceStore } from '@/stores/unifiedPreference.js'
import { 
  X, Mic, Hand, Share2, Check, Plus, Minus, Trash2, 
  ShoppingCart, MapPin, Sparkles, MessageSquare, 
  Send, Copy, CheckCircle2, ChevronRight, Volume2
} from 'lucide-vue-next'

const props = defineProps({
  show: Boolean,
})

const emit = defineEmits(['close'])

const listStore = useShoppingListStore()
const unifiedStore = useUnifiedPreferenceStore()

// 状态
const activeTab = ref('list') // list, voice, share
const voiceListening = ref(false)
const voiceText = ref('')
const gestureMode = ref(false)
const showAddNoteModal = ref(false)
const selectedItem = ref(null)
const noteText = ref('')
const shareCopied = ref(false)

// 计算属性
const groupedItems = computed(() => listStore.groupedItems)
const listStats = computed(() => listStore.listStats)
const currentList = computed(() => listStore.currentList)

// 个性化建议
const suggestions = computed(() => {
  if (!currentList.value) return []
  return unifiedStore.getShoppingListSuggestions(currentList.value.items)
})

// 监听显示状态
watch(() => props.show, (newVal) => {
  if (newVal && currentList.value) {
    // 记录清单查看
    console.log('Shopping list opened:', currentList.value.name)
  }
})

// 切换物品勾选
function toggleItem(item) {
  listStore.toggleItemChecked(item.id)
  
  // 如果全部完成，记录购买完成
  if (listStats.value.unchecked === 0 && listStats.value.total > 0) {
    const purchasedItems = currentList.value.items.filter(i => i.checked)
    unifiedStore.recordPurchaseCompletion(currentList.value.id, purchasedItems)
    listStore.completePurchase()
  }
}

// 更新数量
function updateQuantity(item, delta) {
  listStore.updateItemQuantity(item.id, delta, gestureMode.value ? 'gesture' : 'tap')
}

// 删除物品
function removeItem(item) {
  listStore.removeItem(item.id)
}

// 打开添加备注
function openNoteModal(item) {
  selectedItem.value = item
  noteText.value = item.note || ''
  showAddNoteModal.value = true
}

// 保存备注
function saveNote() {
  if (selectedItem.value) {
    listStore.setItemNote(selectedItem.value.id, noteText.value)
  }
  showAddNoteModal.value = false
  selectedItem.value = null
  noteText.value = ''
}

// 语音输入处理
function toggleVoiceInput() {
  voiceListening.value = !voiceListening.value
  
  if (voiceListening.value) {
    // 模拟语音识别（实际项目中使用 Web Speech API）
    setTimeout(() => {
      voiceText.value = '增加2个西红柿'
      voiceListening.value = false
    }, 2000)
  }
}

// 执行语音指令
function executeVoiceCommand() {
  if (!voiceText.value.trim()) return
  
  const command = listStore.processVoiceInput(voiceText.value)
  const result = listStore.executeVoiceCommand(command)
  
  if (result.success) {
    voiceText.value = ''
    // 显示成功提示
  } else {
    // 显示错误提示
    alert(result.error)
  }
}

// 切换手势模式
function toggleGestureMode() {
  gestureMode.value = !gestureMode.value
  listStore.setGestureMode(gestureMode.value)
}

// 处理手势
function handleGesture(gesture, item) {
  if (!gestureMode.value) return
  
  const result = listStore.handleGesture(gesture, item.id)
  
  // 显示手势反馈
  console.log('Gesture:', gesture, 'Result:', result)
}

// 生成微信小程序卡片
function generateWechatCard() {
  const cardData = listStore.generateWechatCardData()
  console.log('WeChat Card Data:', cardData)
  return cardData
}

// 复制分享文本
function copyShareText() {
  const text = listStore.generateWechatShareText()
  navigator.clipboard.writeText(text).then(() => {
    shareCopied.value = true
    setTimeout(() => shareCopied.value = false, 2000)
  })
}

// 获取区域颜色
function getZoneColor(zoneId) {
  const colors = {
    fresh: 'bg-green-100 text-green-700 border-green-200',
    cold: 'bg-blue-100 text-blue-700 border-blue-200',
    dry: 'bg-amber-100 text-amber-700 border-amber-200',
    seasoning: 'bg-red-100 text-red-700 border-red-200',
    daily: 'bg-purple-100 text-purple-700 border-purple-200',
  }
  return colors[zoneId] || 'bg-gray-100 text-gray-700 border-gray-200'
}

// 获取区域图标
function getZoneIcon(zoneId) {
  const icons = {
    fresh: '🥬',
    cold: '🧊',
    dry: '🌾',
    seasoning: '🧂',
    daily: '🧴',
  }
  return icons[zoneId] || '📦'
}
</script>

<template>
  <Teleport to="body">
    <Transition name="slide">
      <div v-if="show" class="fixed inset-0 z-50 flex justify-end">
        <!-- 遮罩 -->
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="emit('close')"></div>
        
        <!-- 侧边栏 -->
        <div class="relative w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl flex flex-col h-full">
          <!-- 头部 -->
          <div class="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-800 dark:to-gray-900">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white">
                <ShoppingCart class="w-5 h-5" />
              </div>
              <div>
                <h2 class="font-bold text-gray-900 dark:text-white">
                  {{ currentList?.name || '购物清单' }}
                </h2>
                <p class="text-xs text-gray-600 dark:text-gray-400">
                  {{ listStats.checked }}/{{ listStats.total }} 已完成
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
          
          <!-- 进度条 -->
          <div class="px-4 py-2 bg-gray-50 dark:bg-gray-900">
            <div class="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                class="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500"
                :style="{ width: `${listStats.progress}%` }"
              ></div>
            </div>
          </div>
          
          <!-- 工具栏 -->
          <div class="px-4 py-2 border-b border-gray-200 dark:border-gray-800 flex gap-2">
            <button 
              @click="activeTab = 'list'"
              class="flex-1 py-2 text-sm font-medium rounded-lg transition-colors"
              :class="activeTab === 'list' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'"
            >
              清单
            </button>
            <button 
              @click="activeTab = 'voice'"
              class="flex-1 py-2 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-1"
              :class="activeTab === 'voice' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'"
            >
              <Mic class="w-4 h-4" />
              语音
            </button>
            <button 
              @click="activeTab = 'share'"
              class="flex-1 py-2 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-1"
              :class="activeTab === 'share' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'"
            >
              <Share2 class="w-4 h-4" />
              分享
            </button>
          </div>
          
          <!-- 内容区 -->
          <div class="flex-1 overflow-y-auto">
            <!-- 清单视图 -->
            <div v-if="activeTab === 'list'" class="p-4 space-y-6">
              <!-- 个性化建议 -->
              <div v-if="suggestions.length > 0" class="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4">
                <h3 class="font-medium text-amber-900 dark:text-amber-400 flex items-center gap-2 mb-3">
                  <Sparkles class="w-4 h-4" />
                  智能建议
                </h3>
                <div class="space-y-2">
                  <div 
                    v-for="(suggestion, idx) in suggestions" 
                    :key="idx"
                    class="text-sm text-amber-800 dark:text-amber-300 flex items-start gap-2"
                  >
                    <ChevronRight class="w-4 h-4 flex-shrink-0 mt-0.5" />
                    {{ suggestion.reason }}
                  </div>
                </div>
              </div>
              
              <!-- 按区域分组的物品 -->
              <div v-for="(group, zoneId) in groupedItems" :key="zoneId" class="space-y-3">
                <div 
                  class="flex items-center gap-2 px-3 py-2 rounded-lg border"
                  :class="getZoneColor(zoneId)"
                >
                  <span class="text-lg">{{ getZoneIcon(zoneId) }}</span>
                  <span class="font-medium">{{ group.name }}</span>
                  <span class="text-xs opacity-70">({{ group.items.length }})</span>
                </div>
                
                <div class="space-y-2 pl-2">
                  <div
                    v-for="item in group.items"
                    :key="item.id"
                    class="group flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:shadow-md transition-all"
                    :class="{ 'opacity-50': item.checked }"
                    v-touch:swipe="gestureMode ? (e) => handleGesture(e, item) : null"
                  >
                    <!-- 勾选框 -->
                    <button
                      @click="toggleItem(item)"
                      class="w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors"
                      :class="item.checked ? 'bg-green-500 border-green-500' : 'border-gray-300 dark:border-gray-600 hover:border-green-400'"
                    >
                      <Check v-if="item.checked" class="w-4 h-4 text-white" />
                    </button>
                    
                    <!-- 物品信息 -->
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2">
                        <span 
                          class="font-medium text-gray-900 dark:text-white"
                          :class="{ 'line-through text-gray-400': item.checked }"
                        >
                          {{ item.name }}
                        </span>
                        <span v-if="item.note" class="text-xs text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
                          {{ item.note }}
                        </span>
                      </div>
                      <div class="text-sm text-gray-500 dark:text-gray-400">
                        {{ item.quantity }}{{ item.unit }}
                        <span v-if="item.mergedFrom" class="text-xs">
                          (来自 {{ item.mergedFrom.length }} 个菜谱)
                        </span>
                      </div>
                    </div>
                    
                    <!-- 操作按钮 -->
                    <div class="flex items-center gap-1">
                      <button 
                        @click="updateQuantity(item, -1)"
                        class="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        :disabled="item.quantity <= 1"
                      >
                        <Minus class="w-4 h-4 text-gray-500" />
                      </button>
                      <button 
                        @click="updateQuantity(item, 1)"
                        class="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <Plus class="w-4 h-4 text-gray-500" />
                      </button>
                      <button 
                        @click="openNoteModal(item)"
                        class="p-1.5 hover:bg-amber-100 dark:hover:bg-amber-900/30 rounded-lg transition-colors"
                      >
                        <MessageSquare class="w-4 h-4 text-amber-500" />
                      </button>
                      <button 
                        @click="removeItem(item)"
                        class="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 class="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- 空状态 -->
              <div v-if="!currentList || currentList.items.length === 0" class="text-center py-12">
                <ShoppingCart class="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p class="text-gray-500 dark:text-gray-400">购物清单为空</p>
                <p class="text-sm text-gray-400 dark:text-gray-500 mt-1">从菜谱页面选择菜谱生成清单</p>
              </div>
            </div>
            
            <!-- 语音视图 -->
            <div v-else-if="activeTab === 'voice'" class="p-4">
              <div class="text-center py-8">
                <button
                  @click="toggleVoiceInput"
                  class="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 transition-all"
                  :class="voiceListening ? 'bg-red-500 animate-pulse' : 'bg-blue-500 hover:bg-blue-600'"
                >
                  <Mic class="w-10 h-10 text-white" />
                </button>
                
                <p class="text-gray-600 dark:text-gray-400 mb-4">
                  {{ voiceListening ? '正在聆听...' : '点击麦克风开始语音输入' }}
                </p>
                
                <!-- 语音输入显示 -->
                <div v-if="voiceText" class="bg-gray-100 dark:bg-gray-800 rounded-xl p-4 mb-4">
                  <p class="text-gray-900 dark:text-white">{{ voiceText }}</p>
                </div>
                
                <button
                  v-if="voiceText"
                  @click="executeVoiceCommand"
                  class="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center gap-2 mx-auto"
                >
                  <Send class="w-4 h-4" />
                  执行指令
                </button>
              </div>
              
              <!-- 语音指令示例 -->
              <div class="mt-8">
                <h3 class="font-medium text-gray-900 dark:text-white mb-3">支持的语音指令</h3>
                <div class="space-y-2">
                  <div class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <Volume2 class="w-5 h-5 text-blue-500" />
                    <span class="text-sm text-gray-700 dark:text-gray-300">"增加2个西红柿"</span>
                  </div>
                  <div class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <Volume2 class="w-5 h-5 text-blue-500" />
                    <span class="text-sm text-gray-700 dark:text-gray-300">"删除鸡蛋"</span>
                  </div>
                  <div class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <Volume2 class="w-5 h-5 text-blue-500" />
                    <span class="text-sm text-gray-700 dark:text-gray-300">"把牛肉改成300克"</span>
                  </div>
                  <div class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <Volume2 class="w-5 h-5 text-blue-500" />
                    <span class="text-sm text-gray-700 dark:text-gray-300">"给西红柿备注挑选硬一点的"</span>
                  </div>
                </div>
              </div>
              
              <!-- 手势模式开关 -->
              <div class="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <Hand class="w-5 h-5 text-purple-500" />
                    <div>
                      <p class="font-medium text-gray-900 dark:text-white">手势模式</p>
                      <p class="text-xs text-gray-500 dark:text-gray-400">滑动快速操作</p>
                    </div>
                  </div>
                  <button
                    @click="toggleGestureMode"
                    class="w-12 h-6 rounded-full transition-colors relative"
                    :class="gestureMode ? 'bg-purple-500' : 'bg-gray-300 dark:bg-gray-600'"
                  >
                    <div 
                      class="w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all"
                      :class="gestureMode ? 'left-6' : 'left-0.5'"
                    ></div>
                  </button>
                </div>
                <div v-if="gestureMode" class="mt-3 text-xs text-gray-500 dark:text-gray-400 space-y-1">
                  <p>👈 左滑删除 | 👉 右滑勾选</p>
                  <p>👆 上滑增加 | 👇 下滑减少</p>
                </div>
              </div>
            </div>
            
            <!-- 分享视图 -->
            <div v-else-if="activeTab === 'share'" class="p-4">
              <div class="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white mb-6">
                <div class="flex items-center gap-3 mb-4">
                  <ShoppingCart class="w-8 h-8" />
                  <div>
                    <h3 class="font-bold text-lg">{{ currentList?.name }}</h3>
                    <p class="text-green-100 text-sm">{{ listStats.total }} 项物品 · {{ listStats.zones }} 个区域</p>
                  </div>
                </div>
                <div class="flex gap-2">
                  <div 
                    v-for="(group, zoneId) in groupedItems" 
                    :key="zoneId"
                    class="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-lg"
                  >
                    {{ getZoneIcon(zoneId) }}
                  </div>
                </div>
              </div>
              
              <div class="space-y-3">
                <button
                  @click="copyShareText"
                  class="w-full py-3 px-4 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <Copy v-if="!shareCopied" class="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  <CheckCircle2 v-else class="w-5 h-5 text-green-500" />
                  <span class="text-gray-900 dark:text-white">
                    {{ shareCopied ? '已复制到剪贴板' : '复制分享文本' }}
                  </span>
                </button>
                
                <button
                  @click="generateWechatCard"
                  class="w-full py-3 px-4 bg-green-500 text-white rounded-xl flex items-center justify-center gap-2 hover:bg-green-600 transition-colors"
                >
                  <Share2 class="w-5 h-5" />
                  生成微信小程序卡片
                </button>
              </div>
              
              <!-- 预览 -->
              <div class="mt-6">
                <h3 class="font-medium text-gray-900 dark:text-white mb-3">分享预览</h3>
                <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono">
                  {{ listStore.generateWechatShareText() }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
    
    <!-- 添加备注弹窗 -->
    <Transition name="fade">
      <div v-if="showAddNoteModal" class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50">
        <div class="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-sm">
          <h3 class="font-bold text-gray-900 dark:text-white mb-4">
            添加备注 - {{ selectedItem?.name }}
          </h3>
          <input
            v-model="noteText"
            type="text"
            placeholder="例如：挑选硬一点的"
            class="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            @keyup.enter="saveNote"
          >
          <div class="flex gap-3 mt-4">
            <button
              @click="showAddNoteModal = false"
              class="flex-1 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              取消
            </button>
            <button
              @click="saveNote"
              class="flex-1 py-2.5 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
