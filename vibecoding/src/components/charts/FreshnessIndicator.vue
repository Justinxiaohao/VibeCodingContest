<script setup>
import { computed } from 'vue'

const props = defineProps({
  level: {
    type: String,
    default: 'excellent', // excellent, good, fair, poor
    validator: (value) => ['excellent', 'good', 'fair', 'poor'].includes(value)
  },
  days: {
    type: Number,
    default: 0
  },
  size: {
    type: Number,
    default: 40
  }
})

const config = {
  excellent: {
    label: '极新鲜',
    color: '#22c55e',
    bgColor: 'rgba(34, 197, 94, 0.2)',
    icon: '✨',
    progress: 100
  },
  good: {
    label: '新鲜',
    color: '#84cc16',
    bgColor: 'rgba(132, 204, 22, 0.2)',
    icon: '✓',
    progress: 75
  },
  fair: {
    label: '一般',
    color: '#eab308',
    bgColor: 'rgba(234, 179, 8, 0.2)',
    icon: '⚠',
    progress: 50
  },
  poor: {
    label: '不新鲜',
    color: '#ef4444',
    bgColor: 'rgba(239, 68, 68, 0.2)',
    icon: '✕',
    progress: 25
  }
}

const currentConfig = computed(() => config[props.level])

// 计算圆环进度
const circleProgress = computed(() => {
  const radius = (props.size - 4) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (currentConfig.value.progress / 100) * circumference
  
  return {
    radius,
    circumference,
    offset,
    center: props.size / 2
  }
})
</script>

<template>
  <div class="flex items-center gap-2">
    <!-- 新鲜度圆环 -->
    <div class="relative" :style="{ width: size + 'px', height: size + 'px' }">
      <svg :width="size" :height="size" class="transform -rotate-90">
        <!-- 背景圆 -->
        <circle
          :cx="circleProgress.center"
          :cy="circleProgress.center"
          :r="circleProgress.radius"
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          stroke-width="3"
        />
        <!-- 进度圆 -->
        <circle
          :cx="circleProgress.center"
          :cy="circleProgress.center"
          :r="circleProgress.radius"
          fill="none"
          :stroke="currentConfig.color"
          stroke-width="3"
          :stroke-dasharray="circleProgress.circumference"
          :stroke-dashoffset="circleProgress.offset"
          stroke-linecap="round"
          class="transition-all duration-500"
        />
      </svg>
      
      <!-- 中心图标 -->
      <div 
        class="absolute inset-0 flex items-center justify-center text-lg"
        :style="{ color: currentConfig.color }"
      >
        {{ currentConfig.icon }}
      </div>
    </div>
    
    <!-- 标签 -->
    <div class="flex flex-col">
      <span 
        class="text-sm font-medium"
        :style="{ color: currentConfig.color }"
      >
        {{ currentConfig.label }}
      </span>
      <span v-if="days > 0" class="text-xs text-white/50">
        已存放 {{ days }} 天
      </span>
    </div>
  </div>
</template>
