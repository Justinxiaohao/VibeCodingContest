<script setup>
import { Refrigerator, Search, ChefHat } from 'lucide-vue-next'

const props = defineProps({
  type: {
    type: String,
    default: 'fridge', // fridge | search | recipe
    validator: (value) => ['fridge', 'search', 'recipe'].includes(value)
  },
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['action'])

// 预设配置
const configs = {
  fridge: {
    icon: Refrigerator,
    defaultTitle: '冰箱空空如也',
    defaultDescription: '上方添加食材，开始你的烹饪之旅',
    iconClass: 'text-emerald-400'
  },
  search: {
    icon: Search,
    defaultTitle: '没有找到相关食材',
    defaultDescription: '试试其他关键词搜索',
    iconClass: 'text-gray-400'
  },
  recipe: {
    icon: ChefHat,
    defaultTitle: '暂无推荐食谱',
    defaultDescription: '添加更多食材，获取AI推荐',
    iconClass: 'text-orange-400'
  }
}

const config = configs[props.type]
const displayTitle = props.title || config.defaultTitle
const displayDescription = props.description || config.defaultDescription

function handleAction() {
  emit('action')
}
</script>

<template>
  <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
    <!-- 图标 -->
    <div class="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-4">
      <component 
        :is="config.icon" 
        class="w-10 h-10"
        :class="config.iconClass"
      />
    </div>
    
    <!-- 标题 -->
    <h3 class="text-base font-semibold text-gray-800 mb-1">
      {{ displayTitle }}
    </h3>
    
    <!-- 描述 -->
    <p class="text-sm text-gray-500 mb-4">
      {{ displayDescription }}
    </p>
    
    <!-- 操作按钮（可选） -->
    <slot name="action">
      <button
        v-if="type === 'fridge'"
        @click="handleAction"
        class="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium rounded-xl transition-all active:scale-95"
      >
        去添加食材
      </button>
    </slot>
  </div>
</template>
