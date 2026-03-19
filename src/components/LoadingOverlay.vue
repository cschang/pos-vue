<script setup>
defineProps({
  show: { type: Boolean, default: false },
  message: { type: String, default: '' },
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      class="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
      style="z-index: 9000; background-color: rgba(255,255,255,0.1); cursor: wait"
    >
      <div class="text-center p-3 rounded-4" style="background-color: rgba(255,255,255,0.8)">
        <div class="spinner-border text-primary spinner-border-sm" role="status"></div>
        <span v-if="message" class="ms-2 fw-bold small text-dark">{{ message }}</span>
      </div>
    </div>
  </Teleport>
</template>
