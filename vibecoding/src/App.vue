<script setup>
import { RouterView, useRoute } from 'vue-router'
import { computed } from 'vue'
import HomeButton from '@/components/HomeButton.vue'

const route = useRoute()

// 只在非主页显示主页按钮
const showHomeButton = computed(() => {
  return route.path !== '/'
})
</script>

<template>
  <HomeButton v-if="showHomeButton" />
  <RouterView v-slot="{ Component }">
    <Transition name="page" mode="out-in">
      <component :is="Component" />
    </Transition>
  </RouterView>
</template>

<style>
/* 页面切换动画 */
.page-enter-active,
.page-leave-active {
  transition: all 0.25s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
