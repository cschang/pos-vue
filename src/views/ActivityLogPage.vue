<script setup>
import { ref, onMounted } from 'vue';
import { useMainStore } from '../stores/useStore';

const store = useMainStore();
const logs = ref([]);
const isLoading = ref(true);
const expandedRows = ref({});
const error = ref('');

const toDateString = (date) => date.toISOString().slice(0, 10);
const today = toDateString(new Date());
const startDate = ref(today);
const endDate = ref(today);

const loadLogs = async () => {
  isLoading.value = true;
  error.value = '';
  const result = await store.fetchActivityLogs(startDate.value, endDate.value);
  if (result.success) {
    logs.value = result.data;
  } else {
    error.value = '無法取得操作記錄，請稍後再試。';
  }
  isLoading.value = false;
};

onMounted(() => loadLogs());

const toggleRow = (index) => {
  expandedRows.value = { ...expandedRows.value, [index]: !expandedRows.value[index] };
};
</script>

<template>
  <div class="container-fluid py-4">
    <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
      <div>
        <h2 class="h4 mb-1 fw-bold d-flex align-items-center gap-2">
          <i class="bi bi-journal-text text-primary"></i>
          操作記錄
        </h2>
        <p class="text-muted small mb-0">系統所有操作的審計日誌</p>
      </div>
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <div class="input-group input-group-sm shadow-sm" style="width: auto">
          <span class="input-group-text bg-white">
            <i class="bi bi-calendar text-muted"></i>
          </span>
          <input v-model="startDate" type="date" class="form-control" :max="endDate" />
          <span class="input-group-text bg-white text-muted">至</span>
          <input v-model="endDate" type="date" class="form-control" :min="startDate" />
        </div>
        <button
          class="btn btn-primary btn-sm d-flex align-items-center gap-2 shadow-sm"
          @click="loadLogs"
          :disabled="isLoading"
        >
          <i class="bi bi-arrow-clockwise" :class="{ 'spin': isLoading }"></i>
          查詢
        </button>
      </div>
    </div>

    <div v-if="error" class="alert alert-danger small">{{ error }}</div>

    <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-light text-muted small text-uppercase">
            <tr>
              <th class="px-3 py-3" style="width: 40px"></th>
              <th class="px-3 py-3">操作</th>
              <th class="px-3 py-3">請求帳號</th>
              <th class="px-3 py-3">回應狀態</th>
              <th class="px-3 py-3">時間</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="isLoading">
              <tr>
                <td colspan="5" class="text-center py-5 text-muted">
                  <div class="spinner-border spinner-border-sm me-2" role="status"></div>
                  載入中...
                </td>
              </tr>
            </template>
            <template v-else-if="logs.length === 0">
              <tr>
                <td colspan="5" class="text-center py-5 text-muted">目前沒有操作記錄</td>
              </tr>
            </template>
            <template v-else>
              <template v-for="(log, index) in logs" :key="index">
                <tr style="cursor: pointer" @click="toggleRow(index)">
                  <td class="px-3 py-3 text-muted">
                    <i :class="expandedRows[index] ? 'bi bi-chevron-down' : 'bi bi-chevron-right'"></i>
                  </td>
                  <td class="px-3 py-3 fw-medium">{{ log.action }}</td>
                  <td class="px-3 py-3 text-muted">{{ log.payload?.request_data?.username || '—' }}</td>
                  <td class="px-3 py-3">
                    <span
                      v-if="log.payload?.response_status != null"
                      class="badge rounded-pill"
                      :class="
                        log.payload.response_status >= 200 && log.payload.response_status < 300
                          ? 'bg-success-subtle text-success border border-success-subtle'
                          : 'bg-danger-subtle text-danger border border-danger-subtle'
                      "
                    >
                      {{ log.payload.response_status }}
                    </span>
                    <span v-else>—</span>
                  </td>
                  <td class="px-3 py-3 text-muted small">{{ log.created_at }}</td>
                </tr>
                <tr v-if="expandedRows[index]" class="bg-light">
                  <td></td>
                  <td colspan="4" class="px-3 py-3">
                    <pre
                      class="mb-0 small text-dark"
                      style="background:#f1f3f5;border-radius:8px;padding:12px;max-height:300px;overflow-y:auto;white-space:pre-wrap;word-break:break-all"
                    >{{ JSON.stringify(log.payload, null, 2) }}</pre>
                  </td>
                </tr>
              </template>
            </template>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style>
.spin { animation: spin 1s linear infinite; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
</style>
