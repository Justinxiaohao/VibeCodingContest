<script setup>
import { Minus, Plus, Trash2 } from 'lucide-vue-next'

const props = defineProps({
  ingredient: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update', 'remove'])

// 单位选项
const unitOptions = ['个', 'g', 'ml', '把', '根', '颗', '头', '条', '只', '罐', '盒', '片', '块', '勺', '碗']

function decrease() {
  if (props.ingredient.quantity > 1) {
    emit('update', props.ingredient.id, -1)
  }
}

function increase() {
  emit('update', props.ingredient.id, 1)
}

function handleInput(e) {
  const value = parseInt(e.target.value)
  if (!isNaN(value) && value >= 1) {
    emit('update', props.ingredient.id, value, true)
  }
}

function handleUnitChange(e) {
  const newUnit = e.target.value
  emit('update', props.ingredient.id, { unit: newUnit })
}

function handleRemove() {
  emit('remove', props.ingredient.id)
}
</script>

<template>
  <div class="flex items-center gap-2 p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
    <!-- 食材名称 -->
    <div class="flex-1 min-w-0">
      <span class="text-sm font-medium text-gray-800 truncate block">
        {{ ingredient.name }}
      </span>
    </div>
    
    <!-- 数量控制 -->
    <div class="flex items-center gap-1">
      <button
        @click="decrease"
        class="w-7 h-7 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 active:scale-95 transition-all"
        :disabled="ingredient.quantity <= 1"
        aria-label="减少"
      >
        <Minus class="w-3.5 h-3.5 text-gray-600" />
      </button>
      
      <input
        type="number"
        :value="ingredient.quantity"
        @change="handleInput"
        class="w-12 h-7 text-center text-sm font-medium text-gray-800 bg-gray-50 rounded-lg border-0 focus:ring-2 focus:ring-emerald-500"
        min="1"
      />
      
      <button
        @click="increase"
        class="w-7 h-7 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 active:scale-95 transition-all"
        aria-label="增加"
      >
        <Plus class="w-3.5 h-3.5 text-gray-600" />
      </button>
    </div>
    
    <!-- 单位选择 -->
    <select
      :value="ingredient.unit"
      @change="handleUnitChange"
      class="h-7 px-2 text-xs font-medium text-gray-600 bg-gray-50 rounded-lg border-0 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
    >
      <option v-for="unit in unitOptions" :key="unit" :value="unit">
        {{ unit }}
      </option>
    </select>
    
    <!-- 删除按钮 -->
    <button
      @click="handleRemove"
      class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 active:scale-95 transition-all"
      aria-label="删除"
    >
      <Trash2 class="w-4 h-4 text-gray-400 hover:text-red-500" />
    </button>
  </div>
</template>

<style scoped>
/* 隐藏数字输入框的箭头 */
input[type="number"]::-webkit-inner-spin-button,
input[type="number"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type="number"] {
  -moz-appearance: textfield;
}
</style>
