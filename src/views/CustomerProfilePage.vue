<script setup>
import { computed } from 'vue';
import { useMainStore } from '../stores/useStore';

const store = useMainStore();
const user = computed(() => store.user);
</script>

<template>
  <div v-if="!user" class="d-flex justify-content-center align-items-center vh-100">
    <div class="spinner-border text-primary" role="status">
      <span class="visually-hidden">Loading...</span>
    </div>
  </div>

  <div v-else class="container mt-5">
    <div class="row justify-content-center">
      <div class="col-md-8 col-lg-6">
        <div class="card border-0 shadow-lg rounded-4">
          <div class="card-header bg-primary text-white p-4 rounded-top-4 text-center">
            <div
              class="bg-white text-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow"
              style="width: 80px; height: 80px; font-size: 2rem"
            >
              <i class="bi bi-person-fill"></i>
            </div>
            <h3 class="fw-bold mb-0">
              {{
                user?.first_name || user?.last_name
                  ? `${user?.last_name || ''} ${user?.first_name || ''}`
                  : user?.username
              }}
            </h3>
            <p class="mb-0 opacity-75">
              {{ user?.role === 'OWNER' ? '店長' : user?.role === 'STAFF' ? '店員' : '尊貴會員' }}
            </p>
          </div>
          <div class="card-body p-4">
            <h5 class="mb-4 border-bottom pb-2 fw-bold text-secondary">
              <i class="bi bi-person-vcard me-2"></i>個人資訊
            </h5>
            <div class="row g-3">
              <div class="col-sm-6">
                <label class="text-muted small fw-bold text-uppercase">使用者名稱</label>
                <p class="fw-semibold fs-5 text-dark mb-0">@{{ user?.username }}</p>
              </div>
              <div class="col-sm-6">
                <label class="text-muted small fw-bold text-uppercase">手機號碼</label>
                <p class="fw-semibold fs-5 text-dark mb-0">{{ user?.phone || '未填寫' }}</p>
              </div>
              <div class="col-sm-6">
                <label class="text-muted small fw-bold text-uppercase">電子信箱</label>
                <p class="fw-semibold fs-5 text-dark mb-0">{{ user?.email || '未填寫' }}</p>
              </div>
              <div class="col-sm-6">
                <label class="text-muted small fw-bold text-uppercase">性別</label>
                <p class="fw-semibold fs-5 text-dark mb-0">
                  {{ user?.gender === 'M' ? '男' : user?.gender === 'F' ? '女' : '其他/未填寫' }}
                </p>
              </div>
              <div class="col-sm-6">
                <label class="text-muted small fw-bold text-uppercase">生日</label>
                <p class="fw-semibold fs-5 text-dark mb-0">{{ user?.birthday || '未填寫' }}</p>
              </div>
              <div class="col-sm-6">
                <label class="text-muted small fw-bold text-uppercase">加入日期</label>
                <p class="fw-semibold fs-5 text-dark mb-0">
                  {{ user?.date_joined ? new Date(user.date_joined).toLocaleDateString() : '未知' }}
                </p>
              </div>
              <div class="col-sm-6">
                <label class="text-muted small fw-bold text-uppercase">帳號狀態</label>
                <p class="fw-semibold fs-5 text-dark mb-0">
                  <span v-if="user?.is_active" class="badge bg-success">啟用中</span>
                  <span v-else class="badge bg-danger">停用</span>
                </p>
              </div>
              <div class="col-sm-6">
                <label class="text-muted small fw-bold text-uppercase">員工身分</label>
                <p class="fw-semibold fs-5 text-dark mb-0">
                  <span v-if="user?.is_staff" class="badge bg-info text-dark">是</span>
                  <span v-else>否</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
