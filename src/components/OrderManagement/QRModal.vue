<script setup>
import { ref, watch, onMounted } from 'vue';
import QRCode from 'qrcode';

const props = defineProps({
  show: { type: Boolean, default: false },
  url: { type: String, default: '' },
  tableNumber: { type: String, default: '' },
});
const emit = defineEmits(['close']);

const canvasRef = ref(null);

watch(
  () => [props.show, props.url],
  async ([show, url]) => {
    if (show && url && canvasRef.value) {
      await QRCode.toCanvas(canvasRef.value, url, { width: 200, errorCorrectionLevel: 'H' });
    }
  }
);

onMounted(async () => {
  if (props.show && props.url && canvasRef.value) {
    await QRCode.toCanvas(canvasRef.value, props.url, { width: 200, errorCorrectionLevel: 'H' });
  }
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.5);z-index:9999"
    >
      <div
        class="modal-dialog"
        style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);max-width:350px;width:90%;margin:0"
      >
        <div class="modal-content border-0 rounded-4 shadow-lg">
          <div class="modal-header bg-danger text-white border-0 rounded-top-4">
            <h5 class="modal-title fw-bold">加點專用 QR Code</h5>
            <button type="button" class="btn-close btn-close-white" @click="emit('close')"></button>
          </div>
          <div class="modal-body text-center p-4">
            <div class="mb-3">
              <span class="badge bg-light text-dark border px-3 py-2 fs-6">{{ tableNumber }}</span>
            </div>
            <div class="mx-auto p-3 bg-white border rounded-4 mb-3" style="width:fit-content">
              <canvas ref="canvasRef"></canvas>
            </div>
            <p class="text-muted small">
              請將此條碼出示給客戶掃描<br />即可在同一筆訂單中繼續加點餐點
            </p>
          </div>
          <div class="modal-footer border-0 p-3">
            <button class="btn btn-secondary w-100 rounded-pill" @click="emit('close')">
              關閉視窗
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
