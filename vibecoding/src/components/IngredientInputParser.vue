<script setup>
import { ref, watch, computed } from 'vue'
import { Plus, Minus, ChevronDown } from 'lucide-vue-next'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'add'])

const inputValue = ref(props.modelValue)
const parsedResult = ref(null)
const showCustomUnit = ref(false)
const customUnit = ref('')

// 常用单位分组
const unitGroups = [
  {
    name: '重量',
    units: ['g', 'kg', '克', '千克']
  },
  {
    name: '体积',
    units: ['ml', 'l', '毫升', '升']
  },
  {
    name: '数量',
    units: ['个', '只', '条', '根', '颗', '头', '把', '片', '块']
  },
  {
    name: '餐具',
    units: ['勺', '碗', '杯', '罐', '盒']
  }
]

// 所有常用单位
const allUnits = unitGroups.flatMap(g => g.units)

// 食材类型与单位的映射（用于智能推荐）
const ingredientUnitMap = {
  // 肉类
  '肉': 'g', '猪肉': 'g', '牛肉': 'g', '鸡肉': 'g', '羊肉': 'g', '鸭肉': 'g',
  '排骨': 'g', '肉馅': 'g', '培根': '片', '火腿': '片',
  // 海鲜
  '鱼': '条', '虾': 'g', '螃蟹': '只', '鱿鱼': 'g', '扇贝': '个', '花蛤': 'g',
  '三文鱼': 'g', '金枪鱼': '罐',
  // 蔬菜
  '西红柿': '个', '土豆': '个', '胡萝卜': '根', '黄瓜': '根', '茄子': '根',
  '白菜': '颗', '菠菜': '把', '洋葱': '个', '葱': '把', '大蒜': '头',
  '玉米': '根', '红薯': '个',
  // 蛋奶
  '鸡蛋': '个', '牛奶': 'ml', '酸奶': '盒', '奶酪': '片', '黄油': 'g',
  '淡奶油': 'ml', '豆腐': '块', '鹌鹑蛋': '个',
  // 主食
  '米饭': '碗', '面条': 'g', '面包': '片', '面粉': 'g', '意大利面': 'g',
  '米粉': 'g', '饺子皮': 'g',
  // 调味料
  '生抽': '勺', '蚝油': '勺', '醋': '勺', '料酒': '勺', '白糖': 'g',
  '盐': 'g', '胡椒粉': 'g', '辣椒': '个', '番茄酱': '勺', '香油': '勺'
}

// 监听输入变化，实时解析
watch(inputValue, (newVal) => {
  emit('update:modelValue', newVal)
  if (newVal.trim()) {
    parsedResult.value = parseIngredientInput(newVal)
  } else {
    parsedResult.value = null
  }
})

// 智能推荐单位
function getSmartUnit(ingredientName) {
  // 直接匹配
  if (ingredientUnitMap[ingredientName]) {
    return ingredientUnitMap[ingredientName]
  }
  
  // 模糊匹配（包含关键词）
  for (const [key, unit] of Object.entries(ingredientUnitMap)) {
    if (ingredientName.includes(key)) {
      return unit
    }
  }
  
  // 默认单位
  return '个'
}

// 解析食材输入
function parseIngredientInput(input) {
  const trimmed = input.trim()
  
  // 尝试匹配: 食材名 + 数量 + 单位
  let match = trimmed.match(/^(.+?)(\d+)(个|只|条|根|颗|头|把|片|块|勺|碗|杯|罐|盒|g|kg|ml|l|克|千克|毫升|升)$/i)
  if (match) {
    return {
      name: match[1].trim(),
      quantity: parseInt(match[2]),
      unit: match[3].toLowerCase(),
      isValid: true
    }
  }
  
  // 尝试匹配: 数量 + 单位 + 食材名
  match = trimmed.match(/^(\d+)(个|只|条|根|颗|头|把|片|块|勺|碗|杯|罐|盒|g|kg|ml|l|克|千克|毫升|升)(.+)$/i)
  if (match) {
    return {
      name: match[3].trim(),
      quantity: parseInt(match[1]),
      unit: match[2].toLowerCase(),
      isValid: true
    }
  }
  
  // 仅食材名，使用智能推荐单位
  if (trimmed) {
    return {
      name: trimmed,
      quantity: 1,
      unit: getSmartUnit(trimmed),
      isValid: true
    }
  }
  
  return null
}

// 更新解析结果的单位
function updateUnit(newUnit) {
  if (parsedResult.value) {
    parsedResult.value.unit = newUnit
    showCustomUnit.value = false
  }
}

// 应用自定义单位
function applyCustomUnit() {
  if (customUnit.value.trim() && parsedResult.value) {
    parsedResult.value.unit = customUnit.value.trim()
    showCustomUnit.value = false
    customUnit.value = ''
  }
}

// 更新解析结果的数量
function updateQuantity(delta) {
  if (parsedResult.value) {
    const newQty = parsedResult.value.quantity + delta
    if (newQty >= 1) {
      parsedResult.value.quantity = newQty
    }
  }
}

// 处理添加
function handleAdd() {
  if (parsedResult.value && parsedResult.value.isValid) {
    emit('add', { ...parsedResult.value })
    inputValue.value = ''
    parsedResult.value = null
    showCustomUnit.value = false
    customUnit.value = ''
  }
}

// 处理回车
function handleKeyup(e) {
  if (e.key === 'Enter') {
    handleAdd()
  }
}

// 推荐的单位
const recommendedUnit = computed(() => {
  if (parsedResult.value) {
    return getSmartUnit(parsedResult.value.name)
  }
  return null
})
</script>

<template>
  <div class="w-full space-y-3">
    <!-- 输入框 -->
    <div class="relative">
      <input
        v-model="inputValue"
        type="text"
        placeholder="输入食材，如：鸡肉200g, 西红柿2个"
        class="input-glass w-full h-12 px-4 pr-12 rounded-xl"
        @keyup.enter="handleKeyup"
      />
      <button
        v-if="parsedResult"
        @click="handleAdd"
        class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center transition-colors"
      >
        <Plus class="w-5 h-5 text-white" />
      </button>
    </div>
    
    <!-- 解析结果预览 -->
    <div v-if="parsedResult" class="glass-card rounded-xl p-4 animate-fade-in-up">
      <div class="flex items-center justify-between mb-3">
        <span class="text-white/50 text-sm">解析预览</span>
        <span class="text-emerald-400 text-xs">✓ 识别成功</span>
      </div>
      
      <div class="flex items-center gap-4 flex-wrap">
        <!-- 食材名称 -->
        <div class="flex-1 min-w-[100px]">
          <label class="text-white/40 text-xs block mb-1">食材</label>
          <div class="text-white font-medium">{{ parsedResult.name }}</div>
        </div>
        
        <!-- 数量调整 -->
        <div>
          <label class="text-white/40 text-xs block mb-1">数量</label>
          <div class="flex items-center gap-2">
            <button
              @click="updateQuantity(-1)"
              class="w-8 h-8 rounded-lg glass flex items-center justify-center hover:bg-white/10 transition-colors"
              :disabled="parsedResult.quantity <= 1"
            >
              <Minus class="w-4 h-4 text-white/70" />
            </button>
            <span class="w-10 text-center text-white font-medium">{{ parsedResult.quantity }}</span>
            <button
              @click="updateQuantity(1)"
              class="w-8 h-8 rounded-lg glass flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <Plus class="w-4 h-4 text-white/70" />
            </button>
          </div>
        </div>
        
        <!-- 单位选择 -->
        <div class="flex-1 min-w-[120px]">
          <label class="text-white/40 text-xs block mb-1">
            单位
            <span v-if="recommendedUnit && recommendedUnit !== parsedResult.unit" class="text-amber-400 ml-1">
              (推荐: {{ recommendedUnit }})
            </span>
          </label>
          <div class="relative">
            <select
              v-model="parsedResult.unit"
              @change="updateUnit($event.target.value)"
              class="input-glass w-full h-9 px-3 pr-8 rounded-lg text-sm appearance-none cursor-pointer"
            >
              <optgroup v-for="group in unitGroups" :key="group.name" :label="group.name">
                <option v-for="unit in group.units" :key="unit" :value="unit">
                  {{ unit }}
                </option>
              </optgroup>
              <option value="__custom__">+ 自定义单位</option>
            </select>
            <ChevronDown class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
          </div>
        </div>
      </div>
      
      <!-- 自定义单位输入 -->
      <div v-if="showCustomUnit || parsedResult.unit === '__custom__'" class="mt-3 pt-3 border-t border-white/10 animate-fade-in-up">
        <div class="flex items-center gap-2">
          <input
            v-model="customUnit"
            type="text"
            placeholder="输入自定义单位"
            class="input-glass flex-1 h-9 px-3 rounded-lg text-sm"
            @keyup.enter="applyCustomUnit"
          />
          <button
            @click="applyCustomUnit"
            class="px-4 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors text-sm"
          >
            确认
          </button>
          <button
            @click="showCustomUnit = false; parsedResult.unit = recommendedUnit || '个'"
            class="px-3 h-9 rounded-lg glass text-white/50 hover:text-white transition-colors text-sm"
          >
            取消
          </button>
        </div>
      </div>
      
      <!-- 智能推荐提示 -->
      <div v-if="recommendedUnit && recommendedUnit !== parsedResult.unit && !showCustomUnit" class="mt-3 pt-3 border-t border-white/10">
        <button
          @click="parsedResult.unit = recommendedUnit"
          class="text-xs text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1"
        >
          <span>💡</span>
          <span>智能推荐：{{ parsedResult.name }} 建议使用 "{{ recommendedUnit }}" 作为单位</span>
        </button>
      </div>
    </div>
    
    <!-- 提示信息 -->
    <div v-else-if="inputValue" class="glass-card rounded-xl p-3 animate-fade-in-up">
      <p class="text-white/50 text-sm">按回车或点击 + 添加食材</p>
    </div>
  </div>
</template>

<style scoped>
select optgroup {
  background: #1a1a2e;
  color: #6a6a7a;
  font-size: 11px;
  padding: 4px 8px;
}

select option {
  background: #1a1a2e;
  color: white;
  padding: 8px 12px;
  font-size: 13px;
}

/* 隐藏默认的下拉箭头 */
select {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}

/* Firefox 样式 */
select::-ms-expand {
  display: none;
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
</style>