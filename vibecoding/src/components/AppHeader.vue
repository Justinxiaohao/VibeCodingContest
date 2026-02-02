<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Heart, ShoppingCart } from 'lucide-vue-next'
import { useShoppingListStore } from '@/stores/shoppingList.js'

const route = useRoute()
const router = useRouter()
const listStore = useShoppingListStore()

// 是否显示返回按钮
const showBack = computed(() => {
  return route.meta?.showBack === true
})

// 页面标题
const pageTitle = computed(() => {
  return route.meta?.title || 'FridgeChef'
})

// 当前清单物品数
const listItemCount = computed(() => {
  return listStore.currentList?.items?.length || 0
})

// 返回处理
function handleBack() {
  if (route.path === '/recipes') {
    // 从结果页返回时询问确认
    const confirmed = confirm('返回将清空当前结果，确定吗？')
    if (confirmed) {
      router.push('/select')
    }
  } else {
    router.back()
  }
}

// 跳转到购物清单
function goToShoppingList() {
  router.push('/shopping-list')
}
</script>

<template>
  <header class="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm">
    <div class="max-w-md mx-auto h-14 flex items-center justify-between px-4">
      <!-- 左侧：返回按钮 -->
      <div class="w-10 flex items-center justify-start">
        <button
          v-if="showBack"
          @click="handleBack"
          class="p-2 -ml-2 rounded-full hover:bg-gray-100 active:scale-95 transition-all"
          aria-label="返回"
        >
          <ArrowLeft class="w-5 h-5 text-gray-700" />
        </button>
      </div>
      
      <!-- 中间：Logo/标题 -->
      <div class="flex-1 flex items-center justify-center">
        <h1 class="text-lg font-bold tracking-tight text-gray-800">
          {{ pageTitle }}
          <span class="ml-1">🍳</span>
        </h1>
      </div>
      
      <!-- 右侧：购物清单和收藏 -->
      <div class="w-auto flex items-center justify-end gap-1">
        <button
          @click="goToShoppingList"
          class="p-2 rounded-full hover:bg-gray-100 active:scale-95 transition-all relative"
          aria-label="购物清单"
        >
          <ShoppingCart class="w-5 h-5 text-gray-600" />
          <span 
            v-if="listItemCount > 0"
            class="absolute -top-0.5 -right-0.5 w-4 h-4 bg-green-500 text-white text-[10px] font-medium rounded-full flex items-center justify-center"
          >
            {{ listItemCount > 99 ? '99+' : listItemCount }}
          </span>
        </button>
        <button
          class="p-2 rounded-full hover:bg-gray-100 active:scale-95 transition-all relative"
          aria-label="收藏"
        >
          <Heart class="w-5 h-5 text-gray-600" />
          <span class="absolute -top-0.5 -right-0.5 w-4 h-4 bg-orange-400 text-white text-[10px] font-medium rounded-full flex items-center justify-center">
            0
          </span>
        </button>
      </div>
    </div>
  </header>
</template>
