<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: {
    type: Array,
    required: true,
    // [{ date: '1/20', price: 3.5 }, ...]
  },
  width: {
    type: Number,
    default: 200
  },
  height: {
    type: Number,
    default: 60
  }
})

// 计算图表参数
const chartConfig = computed(() => {
  const prices = props.data.map(d => d.price)
  const minPrice = Math.min(...prices) * 0.9
  const maxPrice = Math.max(...prices) * 1.1
  const range = maxPrice - minPrice || 1
  
  const padding = { top: 5, right: 5, bottom: 15, left: 5 }
  const chartWidth = props.width - padding.left - padding.right
  const chartHeight = props.height - padding.top - padding.bottom
  
  return {
    minPrice,
    maxPrice,
    range,
    padding,
    chartWidth,
    chartHeight
  }
})

// 生成路径
const pathData = computed(() => {
  if (props.data.length < 2) return ''
  
  const { minPrice, range, padding, chartWidth, chartHeight } = chartConfig.value
  const stepX = chartWidth / (props.data.length - 1)
  
  let path = ''
  const points = []
  
  props.data.forEach((item, index) => {
    const x = padding.left + index * stepX
    const y = padding.top + chartHeight - ((item.price - minPrice) / range) * chartHeight
    points.push({ x, y, price: item.price, date: item.date })
    
    if (index === 0) {
      path += `M ${x} ${y}`
    } else {
      // 使用贝塞尔曲线使线条更平滑
      const prev = points[index - 1]
      const cpx1 = prev.x + (x - prev.x) / 2
      const cpy1 = prev.y
      const cpx2 = prev.x + (x - prev.x) / 2
      const cpy2 = y
      path += ` C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${x} ${y}`
    }
  })
  
  return { path, points }
})

// 判断趋势
const trend = computed(() => {
  if (props.data.length < 2) return 'stable'
  const first = props.data[0].price
  const last = props.data[props.data.length - 1].price
  const diff = ((last - first) / first) * 100
  
  if (diff < -5) return 'down'
  if (diff > 5) return 'up'
  return 'stable'
})

const trendColor = computed(() => {
  const colors = {
    up: '#ef4444',      // 红色 - 上涨
    down: '#22c55e',    // 绿色 - 下跌
    stable: '#6b7280'   // 灰色 - 稳定
  }
  return colors[trend.value]
})

const trendIcon = computed(() => {
  const icons = {
    up: '↑',
    down: '↓',
    stable: '→'
  }
  return icons[trend.value]
})
</script>

<template>
  <div class="relative">
    <!-- 价格趋势图 -->
    <svg :width="width" :height="height" class="overflow-visible">
      <!-- 渐变定义 -->
      <defs>
        <linearGradient id="priceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" :stop-color="trendColor" stop-opacity="0.3" />
          <stop offset="100%" :stop-color="trendColor" stop-opacity="0" />
        </linearGradient>
      </defs>
      
      <!-- 填充区域 -->
      <path
        v-if="pathData.points.length > 0"
        :d="`${pathData.path} L ${pathData.points[pathData.points.length - 1].x} ${height - 5} L ${pathData.points[0].x} ${height - 5} Z`"
        fill="url(#priceGradient)"
      />
      
      <!-- 价格线 -->
      <path
        v-if="pathData.path"
        :d="pathData.path"
        fill="none"
        :stroke="trendColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      
      <!-- 数据点 -->
      <circle
        v-for="(point, index) in pathData.points"
        :key="index"
        :cx="point.x"
        :cy="point.y"
        r="3"
        :fill="trendColor"
        class="hover:r-4 transition-all"
      >
        <title>{{ point.date }}: ¥{{ point.price.toFixed(2) }}</title>
      </circle>
      
      <!-- X轴标签（只显示首尾） -->
      <text
        v-if="pathData.points.length > 0"
        :x="pathData.points[0].x"
        :y="height - 2"
        text-anchor="middle"
        class="text-[8px] fill-white/50"
      >
        {{ pathData.points[0].date }}
      </text>
      <text
        v-if="pathData.points.length > 1"
        :x="pathData.points[pathData.points.length - 1].x"
        :y="height - 2"
        text-anchor="middle"
        class="text-[8px] fill-white/50"
      >
        {{ pathData.points[pathData.points.length - 1].date }}
      </text>
    </svg>
    
    <!-- 趋势指示器 -->
    <div 
      class="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
      :style="{ backgroundColor: trendColor }"
    >
      {{ trendIcon }}
    </div>
  </div>
</template>
