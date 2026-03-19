<script setup>
import { computed } from 'vue';

const props = defineProps({
  orders: { type: Array, required: true },
});

const stats = computed(() => ({
  pending: props.orders.filter((o) => o.status === 'pending').length,
  preparing: props.orders.filter((o) => o.status === 'preparing').length,
  finished: props.orders.filter((o) => o.status === 'finished').length,
}));
</script>

<template>
  <div class="row g-3 mb-4">
    <div class="col-6 col-md-3">
      <div class="card border-0 shadow-sm rounded-4 bg-danger text-white p-3">
        <small>待處理</small>
        <h2 class="fw-bold mb-0">{{ stats.pending }}</h2>
      </div>
    </div>
    <div class="col-6 col-md-3">
      <div class="card border-0 shadow-sm rounded-4 bg-warning text-dark p-3">
        <small>準備中</small>
        <h2 class="fw-bold mb-0">{{ stats.preparing }}</h2>
      </div>
    </div>
    <div class="col-6 col-md-3">
      <div class="card border-0 shadow-sm rounded-4 bg-success text-white p-3">
        <small>今日已完成</small>
        <h2 class="fw-bold mb-0">{{ stats.finished }}</h2>
      </div>
    </div>
  </div>
</template>
