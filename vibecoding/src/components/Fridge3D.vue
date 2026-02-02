<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['remove', 'update'])

// 冰箱门状态 - 默认打开以显示内部
const isDoorOpen = ref(true)

// 将食材分组到不同层架
const shelfItems = computed(() => {
  const shelves = [[], [], [], []] // 4层架
  props.items.forEach((item, index) => {
    const shelfIndex = index % 4
    shelves[shelfIndex].push(item)
  })
  return shelves
})

// 获取食材emoji
function getIngredientEmoji(name) {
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

function toggleDoor() {
  isDoorOpen.value = !isDoorOpen.value
}

function handleRemove(id) {
  emit('remove', id)
}

function handleItemClick(item) {
  emit('update', item.id, 1)
}
</script>

<template>
  <div class="fridge-wrapper w-full h-full">
    <!-- 冰箱主体 -->
    <div class="fridge-container">
      <!-- 冰箱内部 -->
      <div class="fridge-interior">
        <!-- 顶部灯光 -->
        <div class="fridge-light-top"></div>
        
        <!-- 层架 -->
        <div class="shelves-container">
          <div 
            v-for="(shelf, shelfIndex) in shelfItems" 
            :key="shelfIndex"
            class="shelf"
          >
            <!-- 层架玻璃 -->
            <div class="shelf-glass"></div>
            
            <!-- 食材 -->
            <TransitionGroup name="fridge-item">
              <div
                v-for="item in shelf"
                :key="item.id"
                class="fridge-item"
                @click="handleItemClick(item)"
              >
                <!-- 食材图标 -->
                <div class="item-icon">
                  {{ getIngredientEmoji(item.name) }}
                </div>
                
                <!-- 数量标签 -->
                <div class="item-quantity">
                  {{ item.quantity }}
                </div>
                
                <!-- 删除按钮 -->
                <button
                  @click.stop="handleRemove(item.id)"
                  class="item-delete"
                >
                  ×
                </button>
                
                <!-- 名称提示 -->
                <div class="item-tooltip">
                  {{ item.name }}
                </div>
              </div>
            </TransitionGroup>
            
            <!-- 空层架提示 -->
            <div v-if="shelf.length === 0" class="empty-shelf">
              第 {{ shelfIndex + 1 }} 层
            </div>
          </div>
        </div>
        
        <!-- 温度显示 -->
        <div class="temp-display">
          <span class="temp-dot"></span>
          <span class="temp-text">4°C</span>
        </div>
      </div>
      
      <!-- 冰箱门 -->
      <div 
        class="fridge-door"
        :class="{ 'door-open': isDoorOpen, 'door-closed': !isDoorOpen }"
        @click="toggleDoor"
      >
        <!-- 玻璃门面 -->
        <div class="door-glass">
          <!-- 反光效果 -->
          <div class="door-reflection"></div>
          
          <!-- 门把手 -->
          <div class="door-handle"></div>
          
          <!-- 关闭状态提示 -->
          <div v-if="!isDoorOpen" class="door-hint">
            <div class="hint-icon">❄️</div>
            <p class="hint-text">点击打开冰箱</p>
            <p v-if="items.length > 0" class="hint-count">
              {{ items.length }} 种食材
            </p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 控制按钮 -->
    <button
      @click="toggleDoor"
      class="door-toggle-btn"
    >
      {{ isDoorOpen ? '关闭冰箱门' : '打开冰箱门' }}
    </button>
  </div>
</template>

<style scoped>
.fridge-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.fridge-container {
  position: relative;
  width: 100%;
  height: 400px;
  perspective: 1500px;
}

/* 冰箱内部 */
.fridge-interior {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, #2a2a4a 0%, #1a1a2e 100%);
  border-radius: 20px;
  box-shadow: 
    inset 0 0 60px rgba(0, 0, 0, 0.5),
    inset 0 0 20px rgba(16, 185, 129, 0.1),
    0 20px 60px rgba(0, 0, 0, 0.4);
  overflow: hidden;
}

/* 顶部灯光 */
.fridge-light-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, transparent 100%);
  pointer-events: none;
}

/* 层架容器 */
.shelves-container {
  position: absolute;
  inset: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}

/* 层架 */
.shelf {
  position: relative;
  flex: 1;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%);
  border-radius: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  overflow-x: auto;
  overflow-y: hidden;
}

.shelf-glass {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, transparent 100%);
  border-radius: 12px;
  pointer-events: none;
}

.empty-shelf {
  width: 100%;
  text-align: center;
  color: rgba(255, 255, 255, 0.15);
  font-size: 12px;
}

/* 食材项 */
.fridge-item {
  position: relative;
  flex-shrink: 0;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fridge-item:hover {
  transform: translateY(-4px) scale(1.05);
}

.item-icon {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
}

.fridge-item:hover .item-icon {
  background: rgba(255, 255, 255, 0.15);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
}

.item-quantity {
  position: absolute;
  bottom: -4px;
  right: -4px;
  width: 20px;
  height: 20px;
  background: #10b981;
  color: white;
  font-size: 10px;
  font-weight: bold;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}

.item-delete {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 18px;
  height: 18px;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fridge-item:hover .item-delete {
  opacity: 1;
}

.item-tooltip {
  position: absolute;
  bottom: -24px;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
}

.fridge-item:hover .item-tooltip {
  opacity: 1;
}

/* 温度显示 */
.temp-display {
  position: absolute;
  bottom: 16px;
  right: 16px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  padding: 6px 12px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.temp-dot {
  width: 6px;
  height: 6px;
  background: #34d399;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.temp-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  font-family: monospace;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* 冰箱门 */
.fridge-door {
  position: absolute;
  inset: 0;
  transform-origin: left center;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  z-index: 10;
}

.door-closed {
  transform: perspective(1500px) rotateY(0deg);
}

.door-open {
  transform: perspective(1500px) rotateY(-100deg);
}

.door-glass {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 50%, rgba(255, 255, 255, 0.1) 100%);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  box-shadow: 
    0 0 40px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  overflow: hidden;
}

.door-reflection {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, transparent 50%);
  pointer-events: none;
}

.door-handle {
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 80px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.1) 100%);
  border-radius: 4px;
  box-shadow: 
    0 2px 8px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.door-hint {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.3);
}

.hint-icon {
  font-size: 48px;
  margin-bottom: 12px;
  opacity: 0.8;
}

.hint-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.hint-count {
  color: #34d399;
  font-size: 12px;
  margin-top: 8px;
}

/* 切换按钮 */
.door-toggle-btn {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.door-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

/* 食材动画 */
.fridge-item-enter-active,
.fridge-item-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.fridge-item-enter-from {
  opacity: 0;
  transform: translateY(-20px) scale(0.8);
}

.fridge-item-leave-to {
  opacity: 0;
  transform: translateX(30px) scale(0.8);
}

/* 滚动条隐藏 */
.shelf::-webkit-scrollbar {
  display: none;
}

.shelf {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
