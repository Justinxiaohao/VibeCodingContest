<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: {
    type: Object,
    required: true,
    // { protein: 30, carbs: 50, fat: 20 }
  },
  size: {
    type: Number,
    default: 120
  },
  strokeWidth: {
    type: Number,
    default: 12
  }
})

const colors = {
  protein: '#3b82f6', // 蓝色 - 蛋白质
  carbs: '#22c55e',   // 绿色 - 碳水
  fat: '#f59e0b'      // 琥珀色 - 脂肪
}

const labels = {
  protein: '蛋白质',
  carbs: '碳水',
  fat: '脂肪'
}

// 计算环形图路径
const segments = computed(() => {
  const total = props.data.protein + props.data.carbs + props.data.fat
  if (total === 0) return []
  
  const radius = (props.size - props.strokeWidth) / 2
  const center = props.size / 2
  const circumference = 2 * Math.PI * radius
  
  let currentOffset = 0
  const segments = []
  
  for (const [key, value] of Object.entries(props.data)) {
    const percentage = value / total
    const dashArray = circumference * percentage
    const dashOffset = -currentOffset
    
    segments.push({
      key,
      color: colors[key],
      label: labels[key],
      value,
      percentage: Math.round(percentage * 100),
      dashArray: `${dashArray} ${circumference - dashArray}`,
      dashOffset,
      circumference
    })
    
    currentOffset += dashArray
  }
  
  return segments
})

// SVG 圆形参数
const circleConfig = computed(() => {
  const radius = (props.size - props.strokeWidth) / 2
  return {
    cx: props.size / 2,
    cy: props.size / 2,
    r: radius
  }
})
</script>

<template>
  <div class="relative inline-flex items-center justify-center">
    <!-- SVG 环形图 -->
    <svg :width="size" :height="size" class="transform -rotate-90">
      <!-- 背景圆环 -->
      <circle
        :cx="circleConfig.cx"
        :cy="circleConfig.cy"
        :r="circleConfig.r"
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        :stroke-width="strokeWidth"
      />
      
      <!-- 数据段 -->
      <circle
        v-for="segment in segments"
        :key="segment.key"
        :cx="circleConfig.cx"
        :cy="circleConfig.cy"
        :r="circleConfig.r"
        fill="none"
        :stroke="segment.color"
        :stroke-width="strokeWidth"
        :stroke-dasharray="segment.dashArray"
        :stroke-dashoffset="segment.dashOffset"
        stroke-linecap="round"
        class="transition-all duration-500"
      />
    </svg>
    
    <!-- 中心内容 -->
    <div class="absolute inset-0 flex flex-col items-center justify-center">
      <slot>
        <span class="text-lg font-bold text-white">营养</span>
        <span class="text-xs text-white/60">占比</span>
      </slot>
    </div>
  </div>
  
  <!-- 图例 -->
  <div class="flex justify-center gap-3 mt-3">
    <div
      v-for="segment in segments"
      :key="segment.key"
      class="flex items-center gap-1.5"
    >
      <div
        class="w-3 h-3 rounded-full"
        :style="{ backgroundColor: segment.color }"
      />
      <span class="text-xs text-white/70">
        {{ segment.label }} {{ segment.percentage }}%
      </span>
    </div>
  </div>
</template>
