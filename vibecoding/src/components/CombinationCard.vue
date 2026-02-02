<script setup>
import { ref } from 'vue'
import { ChevronDown, Plus, Trash2 } from 'lucide-vue-next'

const props = defineProps({
  combo: {
    type: Object,
    required: true
  },
  isCustom: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['add', 'delete', 'confirm-delete'])

const isExpanded = ref(false)

function toggleExpand() {
  isExpanded.value = !isExpanded.value
}

function handleAdd() {
  emit('add', props.combo)
}

function handleDelete(e) {
  e.stopPropagation()
  emit('confirm-delete', props.combo)
}

// 获取食材emoji
function getEmoji(name) {
  const emojiMap = {
    '西红柿': '🍅', '土豆': '🥔', '胡萝卜': '🥕', '黄瓜': '🥒',
    '茄子': '🍆', '白菜': '🥬', '菠菜': '🥬', '洋葱': '🧅',
    '葱': '🌿', '大蒜': '🧄', '猪肉': '🥩', '牛肉': '🥩',
    '鸡肉': '🍗', '鸭肉': '🍗', '肉馅': '🥩', '排骨': '🍖',
    '培根': '🥓', '火腿': '🍖', '鱼': '🐟', '虾': '🦐',
    '螃蟹': '🦀', '鱿鱼': '🦑', '扇贝': '🦪', '花蛤': '🐚',
    '三文鱼': '🐟', '金枪鱼': '🐟', '鸡蛋': '🥚', '牛奶': '🥛',
    '酸奶': '🥛', '奶酪': '🧀', '黄油': '🧈', '淡奶油': '🥛',
    '豆腐': '🧊', '鹌鹑蛋': '🥚', '米饭': '🍚', '面条': '🍜',
    '面包': '🍞', '面粉': '🌾', '意大利面': '🍝', '米粉': '🍜',
    '饺子皮': '🥟', '玉米': '🌽', '红薯': '🍠', '生抽': '🍶',
    '蚝油': '🍶', '醋': '🍶', '料酒': '🍶', '白糖': '🧂',
    '盐': '🧂', '胡椒粉': '🧂', '辣椒': '🌶️', '番茄酱': '🍅',
    '香油': '🍶'
  }
  return emojiMap[name] || '🥘'
}
</script>

<template>
  <div class="combination-card">
    <!-- 卡片头部 -->
    <div 
      @click="toggleExpand"
      class="flex items-center gap-3 px-3 py-2 rounded-xl glass hover:bg-white/10 transition-all cursor-pointer group"
    >
      <span class="text-lg">{{ combo.icon }}</span>
      <span class="text-white/80 text-sm flex-1">{{ combo.name }}</span>
      <span class="text-white/40 text-xs">({{ combo.items.length }})</span>
      
      <!-- 展开箭头 -->
      <ChevronDown 
        class="w-4 h-4 text-white/40 transition-transform duration-300"
        :class="{ 'rotate-180': isExpanded }"
      />
      
      <!-- 添加按钮 -->
      <button
        @click.stop="handleAdd"
        class="w-7 h-7 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
      >
        <Plus class="w-4 h-4 text-emerald-400 group-hover:text-white" />
      </button>
      
      <!-- 删除按钮（仅自定义组合） -->
      <button
        v-if="isCustom"
        @click.stop="handleDelete"
        class="w-7 h-7 rounded-lg bg-red-500/20 hover:bg-red-500 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
      >
        <Trash2 class="w-4 h-4 text-red-400 group-hover:text-white" />
      </button>
    </div>
    
    <!-- 展开的食材详情 -->
    <Transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0 max-h-0"
      enter-to-class="opacity-100 max-h-96"
      leave-active-class="transition-all duration-300 ease-in"
      leave-from-class="opacity-100 max-h-96"
      leave-to-class="opacity-0 max-h-0"
    >
      <div v-show="isExpanded" class="overflow-hidden">
        <div class="mt-2 p-3 glass-card rounded-xl space-y-2">
          <p class="text-white/40 text-xs mb-2">包含食材：</p>
          <div class="flex flex-wrap gap-2">
            <div
              v-for="item in combo.items"
              :key="item.id"
              class="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5"
            >
              <span>{{ getEmoji(item.name) }}</span>
              <span class="text-white/70 text-xs">{{ item.name }}</span>
              <span class="text-emerald-400 text-xs">{{ item.quantity }}{{ item.unit }}</span>
            </div>
          </div>
          
          <!-- 快速添加按钮 -->
          <button
            @click="handleAdd"
            class="w-full mt-3 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <Plus class="w-4 h-4" />
            添加全部食材
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.combination-card {
  position: relative;
}
</style>
