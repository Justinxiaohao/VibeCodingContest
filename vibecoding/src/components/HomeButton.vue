<script setup>
import { useRouter } from 'vue-router'
import { Home } from 'lucide-vue-next'

const router = useRouter()

function goHome() {
  router.push('/')
}
</script>

<template>
  <button
    @click="goHome"
    class="home-button fixed top-4 right-4 z-50 w-11 h-11 rounded-xl glass-strong flex items-center justify-center transition-all duration-300 hover:scale-110 hover:bg-white/15 group"
    title="回到主页"
  >
    <Home class="w-5 h-5 text-white/70 group-hover:text-emerald-400 transition-colors" />
  </button>
</template>

<style scoped>
.home-button {
  box-shadow: 
    0 4px 20px rgba(0, 0, 0, 0.3),
    0 0 0 1px rgba(255, 255, 255, 0.1);
}

.home-button:hover {
  box-shadow: 
    0 6px 30px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(255, 255, 255, 0.15),
    0 0 20px rgba(16, 185, 129, 0.2);
}

/* 移动端适配 */
@media (max-width: 768px) {
  .home-button {
    top: 12px;
    right: 12px;
    width: 40px;
    height: 40px;
  }
}
</style>
