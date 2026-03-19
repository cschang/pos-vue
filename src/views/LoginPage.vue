<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useMainStore } from '../stores/useStore';
import { ElMessage } from 'element-plus';

const store = useMainStore();
const router = useRouter();

const username = ref(import.meta.env.VITE_LOGIN_NAME || '');
const password = ref(import.meta.env.VITE_LOGIN_PASSWORD || '');
const loading = ref(false);
const error = ref('');

const handleSubmit = async () => {
  error.value = '';
  loading.value = true;

  const result = await store.login(username.value, password.value);

  if (result.success) {
    const currentUser = store.user;
    let targetPath = '/order-management';
    if (currentUser?.role === 'CUSTOMER') {
      targetPath = '/profile';
    }
    router.replace(targetPath);
  } else {
    error.value = result.message || '帳號或密碼錯誤';
  }
  loading.value = false;
};
</script>

<template>
  <div class="container-fluid vh-100 d-flex align-items-center justify-content-center bg-light">
    <div
      class="card shadow-sm border-0 rounded-4"
      style="max-width: 420px; width: 100%; background: #ffffff"
    >
      <div class="card-body p-4 p-md-5">
        <div class="text-center mb-4">
          <div
            class="bg-primary bg-opacity-10 text-primary rounded-3 d-inline-flex align-items-center justify-content-center mb-3"
            style="width: 60px; height: 60px"
          >
            <i class="bi bi-shield-lock-fill fs-2"></i>
          </div>
          <h3 class="fw-bold text-dark mb-1">雲端 POS 管理系統</h3>
          <p class="text-muted small">請輸入您的帳號密碼以訪問控制台</p>
        </div>

        <div v-if="error" class="alert alert-danger border-0 py-2 small d-flex align-items-center" role="alert">
          <i class="bi bi-exclamation-circle-fill me-2"></i>{{ error }}
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="mb-3">
            <label class="form-label small fw-semibold text-secondary">帳號名稱</label>
            <div class="input-group">
              <span class="input-group-text bg-light border-0">
                <i class="bi bi-person text-muted"></i>
              </span>
              <input
                v-model="username"
                type="text"
                class="form-control bg-light border-0"
                placeholder="用戶名"
                required
              />
            </div>
          </div>

          <div class="mb-4">
            <label class="form-label small fw-semibold text-secondary">安全密碼</label>
            <div class="input-group">
              <span class="input-group-text bg-light border-0">
                <i class="bi bi-key text-muted"></i>
              </span>
              <input
                v-model="password"
                type="password"
                class="form-control bg-light border-0"
                placeholder="密碼"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            class="btn btn-primary w-100 fw-bold py-2 rounded-3 shadow-sm"
            :disabled="loading"
          >
            <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
            {{ loading ? '系統驗證中...' : '登入系統' }}
          </button>
        </form>

        <div class="text-center mt-4">
          <p class="text-muted mb-1" style="font-size: 0.75rem">
            © 2026 SmartPOS Inc. All Rights Reserved.
          </p>
          <span v-if="$env?.VITE_VERSION" class="badge bg-light text-muted fw-normal" style="font-size: 0.65rem">
            v{{ $env.VITE_VERSION }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
