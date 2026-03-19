<script setup>
import { ref, computed, onMounted } from 'vue';
import { useMainStore } from '../stores/useStore';
import { ElMessage } from 'element-plus';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Title, Tooltip, Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'vue-chartjs';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const COLORS = [
  '#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#3b82f6',
  '#ec4899', '#14b8a6', '#8b5cf6', '#ef4444', '#06b6d4',
];

const store = useMainStore();
const today = new Date().toISOString().split('T')[0];
const startDate = ref(today);
const endDate = ref(today);
const statsData = ref(null);
const loading = ref(false);

onMounted(() => handleSearch());

const handleSearch = async () => {
  if (!startDate.value || !endDate.value) {
    ElMessage.error('請選擇完整日期範圍');
    return;
  }
  loading.value = true;
  const result = await store.fetchOrdersSummary(startDate.value, endDate.value);
  if (result.success) {
    statsData.value = result.data;
  } else {
    ElMessage.error(result.message || '查詢失敗');
  }
  loading.value = false;
};

const barData = computed(() => {
  if (!statsData.value) return null;
  return {
    labels: statsData.value.charts.items.map((i) => i.product_name),
    datasets: [
      {
        label: '銷售金額',
        data: statsData.value.charts.items.map((i) => i.amount),
        backgroundColor: statsData.value.charts.items.map((_, idx) => COLORS[idx % COLORS.length]),
        borderRadius: 6, maxBarThickness: 48,
      },
      {
        label: '數量',
        data: statsData.value.charts.items.map((i) => i.qty),
        backgroundColor: statsData.value.charts.items.map((_, idx) => COLORS[idx % COLORS.length] + '66'),
        borderRadius: 6, maxBarThickness: 48,
      },
    ],
  };
});

const barOptions = {
  responsive: true, maintainAspectRatio: false,
  plugins: {
    legend: { position: 'top' },
    title: { display: true, text: '品項銷售統計', font: { size: 16 } },
  },
  scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
};

const doughnutData = computed(() => {
  if (!statsData.value) return null;
  return {
    labels: statsData.value.charts.categories.map((c) => c.category_name),
    datasets: [
      {
        data: statsData.value.charts.categories.map((c) => c.amount),
        backgroundColor: statsData.value.charts.categories.map((_, idx) => COLORS[idx % COLORS.length]),
        borderWidth: 2, borderColor: '#fff', hoverOffset: 8,
      },
    ],
  };
});

const doughnutOptions = {
  responsive: true, maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom' },
    title: { display: true, text: '分類營收佔比', font: { size: 16 } },
  },
};
</script>

<template>
  <div class="container py-3">
    <!-- 標題 -->
    <div class="d-flex align-items-center mb-4">
      <i class="bi bi-bar-chart-line-fill fs-3 text-primary me-2"></i>
      <h4 class="fw-bold mb-0">營業統計</h4>
    </div>

    <!-- 日期選擇 -->
    <div class="card border-0 shadow-sm rounded-4 mb-4">
      <div class="card-body p-3">
        <div class="row g-2 align-items-end">
          <div class="col-5 col-md-4">
            <label class="form-label small fw-bold mb-1">開始日期</label>
            <input type="date" class="form-control" v-model="startDate" />
          </div>
          <div class="col-5 col-md-4">
            <label class="form-label small fw-bold mb-1">結束日期</label>
            <input type="date" class="form-control" v-model="endDate" />
          </div>
          <div class="col-2 col-md-4">
            <button class="btn btn-primary w-100 rounded-3" @click="handleSearch" :disabled="loading">
              <span v-if="loading" class="spinner-border spinner-border-sm"></span>
              <i v-else class="bi bi-search"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 载入中 -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="text-muted mt-2">載入中...</p>
    </div>

    <!-- 無資料 -->
    <div v-else-if="!statsData" class="text-center py-5 text-muted">
      <i class="bi bi-inbox fs-1"></i>
      <p class="mt-2">請選擇日期範圍並查詢</p>
    </div>

    <!-- 有資料 -->
    <template v-else>
      <!-- 摘要卡片 -->
      <div class="row g-3 mb-4">
        <div class="col-6">
          <div class="card border-0 shadow-sm rounded-4 h-100">
            <div class="card-body text-center p-3">
              <div class="text-muted small fw-bold mb-1"><i class="bi bi-cash-stack me-1"></i>總營收</div>
              <div class="fs-3 fw-bold text-success">${{ statsData.summary.total_revenue.toLocaleString() }}</div>
            </div>
          </div>
        </div>
        <div class="col-6">
          <div class="card border-0 shadow-sm rounded-4 h-100">
            <div class="card-body text-center p-3">
              <div class="text-muted small fw-bold mb-1"><i class="bi bi-receipt me-1"></i>總訂單數</div>
              <div class="fs-3 fw-bold text-primary">{{ statsData.summary.total_orders }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 長條圖 -->
      <div v-if="barData" class="card border-0 shadow-sm rounded-4 mb-4">
        <div class="card-body p-3">
          <div style="height: 320px">
            <Bar :data="barData" :options="barOptions" />
          </div>
        </div>
      </div>

      <!-- 甜甜圈 -->
      <div v-if="doughnutData" class="card border-0 shadow-sm rounded-4 mb-4">
        <div class="card-body p-3">
          <div style="height: 300px" class="d-flex justify-content-center">
            <Doughnut :data="doughnutData" :options="doughnutOptions" />
          </div>
        </div>
      </div>

      <!-- 品項明細表 -->
      <div class="card border-0 shadow-sm rounded-4 mb-4">
        <div class="card-body p-3">
          <h6 class="fw-bold mb-3"><i class="bi bi-list-ul me-2"></i>品項明細</h6>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr><th>品名</th><th class="text-center">數量</th><th class="text-end">金額</th></tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in statsData.charts.items" :key="idx">
                  <td>
                    <span class="d-inline-block rounded-circle me-2" :style="{ width: '10px', height: '10px', backgroundColor: COLORS[idx % COLORS.length] }"></span>
                    {{ item.product_name }}
                  </td>
                  <td class="text-center">{{ item.qty }}</td>
                  <td class="text-end">${{ item.amount }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 分類明細表 -->
      <div class="card border-0 shadow-sm rounded-4 mb-4">
        <div class="card-body p-3">
          <h6 class="fw-bold mb-3"><i class="bi bi-tags me-2"></i>分類明細</h6>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr><th>分類</th><th class="text-center">數量</th><th class="text-end">金額</th></tr>
              </thead>
              <tbody>
                <tr v-for="(cat, idx) in statsData.charts.categories" :key="idx">
                  <td>
                    <span class="d-inline-block rounded-circle me-2" :style="{ width: '10px', height: '10px', backgroundColor: COLORS[idx % COLORS.length] }"></span>
                    {{ cat.category_name }}
                  </td>
                  <td class="text-center">{{ cat.qty }}</td>
                  <td class="text-end">${{ cat.amount }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
