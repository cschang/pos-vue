<script setup>
import { computed, onMounted } from 'vue';
import { useMainStore } from './stores/useStore';
import Navbar from './components/Navbar.vue';

const store = useMainStore();
const isReady = computed(() => store.isReady);
</script>

<template>
  <!-- 全頁 Loading（等待初始化完成） -->
  <div v-if="!isReady" class="d-flex justify-content-center align-items-center vh-100">
    <div class="spinner-border text-primary" role="status">
      <span class="visually-hidden">Loading...</span>
    </div>
  </div>

  <!-- 主要 App -->
  <div v-else>
    <Navbar />
    <RouterView />
  </div>
</template>
