<script setup>
import { computed } from 'vue'
import { Plus, Check, Minus } from 'lucide-vue-next'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  selected: {
    type: Boolean,
    default: false
  },
  selectedQuantity: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['add', 'update'])

// 食材emoji映射
const emojiMap = {
  'tomato': '🍅', 'potato': '🥔', 'carrot': '🥕', 'cucumber': '🥒',
  'eggplant': '🍆', 'cabbage': '🥬', 'spinach': '🥬', 'onion': '🧅',
  'scallion': '🌿', 'garlic': '🧄', 'pork': '🥩', 'beef': '🥩',
  'chicken': '🍗', 'duck': '🍗', 'minced_pork': '🥩', 'ribs': '🍖',
  'bacon': '🥓', 'ham': '🍖', 'fish': '🐟', 'shrimp': '🦐',
  'crab': '🦀', 'squid': '🦑', 'scallop': '🦪', 'clam': '🐚',
  'salmon': '🐟', 'tuna': '🐟', 'egg': '🥚', 'milk': '🥛',
  'yogurt': '🥛', 'cheese': '🧀', 'butter': '🧈', 'cream': '🥛',
  'tofu': '🧊', 'quail_egg': '🥚', 'rice': '🍚', 'noodles': '🍜',
  'bread': '🍞', 'flour': '🌾', 'pasta': '🍝', 'rice_noodle': '🍜',
  'dumpling_wrapper': '🥟', 'corn': '🌽', 'sweet_potato': '🍠',
  'soy_sauce': '🍶', 'oyster_sauce': '🍶', 'vinegar': '🍶',
  'cooking_wine': '🍶', 'sugar': '🧂', 'salt': '🧂', 'pepper': '🧂',
  'chili': '🌶️', 'ketchup': '🍅', 'sesame_oil': '🍶'
}

const ingredientEmoji = computed(() => {
  return emojiMap[props.item.id] || '🥘'
})

function handleClick() {
  emit('add', props.item)
}

function handleDecrease(e) {
  e.stopPropagation()
  if (props.selectedQuantity > 1) {
    emit('update', props.item.id, -1)
  }
}

function handleIncrease(e) {
  e.stopPropagation()
  emit('update', props.item.id, 1)
}
</script>

<template>
  <div
    class="group relative w-full rounded-2xl glass-card p-3 flex flex-col items-center justify-center gap-2 transition-all duration-300 hover:scale-105 hover:shadow-xl"
    :class="{ 'selected-ring': selected }"
  >
    <!-- 食材按钮区域 -->
    <button
      @click="handleClick"
      class="w-full aspect-square flex flex-col items-center justify-center gap-2"
    >
      <!-- 选中指示器 -->
      <div
        v-if="selected"
        class="absolute top-2 right-2 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg animate-fade-in-up"
      >
        <Check class="w-4 h-4 text-white" />
      </div>
      
      <!-- 添加按钮（悬停显示） -->
      <div
        v-else
        class="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/10 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center"
      >
        <Plus class="w-4 h-4 text-white/70" />
      </div>
      
      <!-- 食材图标 -->
      <div class="text-4xl filter drop-shadow-lg transition-transform duration-300 group-hover:scale-110">
        {{ ingredientEmoji }}
      </div>
      
      <!-- 食材名称 -->
      <span class="text-sm font-medium text-white/90 text-center truncate w-full">
        {{ item.name }}
      </span>
      
      <!-- 默认数量提示 -->
      <span class="text-xs text-white/40">
        {{ item.defaultQty }}{{ item.defaultUnit }}
      </span>
      
      <!-- 悬停光效 -->
      <div class="absolute inset-0 rounded-2xl bg-gradient-to-t from-emerald-500/0 to-emerald-500/0 group-hover:from-emerald-500/10 transition-all duration-300 pointer-events-none"></div>
    </button>
    
    <!-- 数量控制按钮组（仅在选中时显示） -->
    <div
      v-if="selected"
      class="w-full flex items-center justify-between gap-2 mt-1 pt-2 border-t border-white/10 animate-fade-in-up"
    >
      <!-- 减号按钮 -->
      <button
        @click="handleDecrease"
        class="w-8 h-8 rounded-full glass flex items-center justify-center transition-all duration-200 hover:bg-rose-500/20 hover:shadow-lg hover:shadow-rose-500/20 active:scale-90 disabled:opacity-30 disabled:cursor-not-allowed"
        :disabled="selectedQuantity <= 1"
        aria-label="减少"
      >
        <Minus class="w-4 h-4 text-white/70 hover:text-rose-400 transition-colors" />
      </button>
      
      <!-- 数量显示 -->
      <span class="text-sm font-semibold text-white/90 min-w-[2rem] text-center">
        {{ selectedQuantity }}
      </span>
      
      <!-- 加号按钮 -->
      <button
        @click="handleIncrease"
        class="w-8 h-8 rounded-full glass flex items-center justify-center transition-all duration-200 hover:bg-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/20 active:scale-90"
        aria-label="增加"
      >
        <Plus class="w-4 h-4 text-white/70 hover:text-emerald-400 transition-colors" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.selected-ring {
  box-shadow: 
    0 0 0 2px #10b981,
    0 0 20px rgba(16, 185, 129, 0.4),
    inset 0 0 20px rgba(16, 185, 129, 0.1);
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fade-in-up 0.3s ease-out;
}

/* 按钮点击动画 */
button:active {
  transform: scale(0.9);
}

button:not(:active) {
  transform: scale(1);
}
</style>
