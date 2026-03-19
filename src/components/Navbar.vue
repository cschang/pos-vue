<script setup>
import { ref, computed } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { useMainStore } from '../stores/useStore';

const store = useMainStore();
const route = useRoute();
const isOpen = ref(false);

const isAuthenticated = computed(() => store.isAuthenticated);
const user = computed(() => store.user);

const isActive = (path) => (route.path === path ? 'active' : '');
const toggleMenu = () => { isOpen.value = !isOpen.value; };
const closeMenu = () => { isOpen.value = false; };

const handleLogout = () => {
  if (window.confirm('確定要登出系統嗎？')) {
    store.logout();
    closeMenu();
  }
};
</script>

<template>
  <template v-if="isAuthenticated">
    <!-- 頂部 Navbar -->
    <nav class="navbar navbar-dark bg-primary shadow-sm px-3 sticky-top">
      <button class="navbar-toggler border-0" type="button" @click="toggleMenu">
        <span class="navbar-toggler-icon"></span>
      </button>
      <span class="navbar-brand mb-0 h1 fw-bold">{{ user?.store_name }}</span>
      <div style="width: 40px"></div>
    </nav>

    <!-- Offcanvas 側邊選單 -->
    <div
      class="offcanvas offcanvas-start"
      :class="{ show: isOpen }"
      :style="{ visibility: isOpen ? 'visible' : 'hidden', width: '280px' }"
    >
      <div class="offcanvas-header border-bottom">
        <h5 class="offcanvas-title fw-bold">
          <i class="bi bi-shop me-2"></i>功能選單
        </h5>
        <button type="button" class="btn-close" @click="closeMenu"></button>
      </div>

      <div class="offcanvas-body">
        <div class="list-group list-group-flush">
          <!-- 用戶資訊 -->
          <div class="d-flex align-items-center gap-2 mb-3">
            <div
              class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
              style="width: 35px; height: 35px"
            >
              <i class="bi bi-person-fill"></i>
            </div>
            <div>
              <h5 class="offcanvas-title fw-bold mb-0">{{ user?.username }}</h5>
              <small class="text-muted">
                {{
                  user?.role === 'OWNER'
                    ? '店長權限'
                    : user?.role === 'CUSTOMER'
                    ? '客戶帳號'
                    : '店員帳號'
                }}
              </small>
            </div>
          </div>

          <button
            class="list-group-item list-group-item-action border-0 text-danger"
            @click="handleLogout"
          >
            <i class="bi bi-box-arrow-right me-3"></i>登出系統
          </button>

          <div class="text-muted small fw-bold mt-2 mb-2 ms-2 text-uppercase">管理中心</div>

          <!-- 訂單管理 (STAFF, OWNER) -->
          <RouterLink
            v-if="user?.role === 'STAFF' || user?.role === 'OWNER' || user?.is_superuser"
            :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/order-management')}`"
            to="/order-management"
            @click="closeMenu"
          >
            <i class="bi bi-clipboard-data me-3"></i>訂單管理
          </RouterLink>

          <!-- 掃碼功能 (STAFF, OWNER) -->
          <RouterLink
            v-if="user?.role === 'STAFF' || user?.role === 'OWNER'"
            :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/qr-generator')}`"
            to="/qr-generator"
            @click="closeMenu"
          >
            <i class="bi bi-qr-code-scan me-3"></i>掃碼功能
          </RouterLink>

          <!-- 點餐 (非 CUSTOMER) -->
          <RouterLink
            v-if="user?.role !== 'CUSTOMER'"
            :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/orders')}`"
            to="/orders"
            @click="closeMenu"
          >
            <i class="bi bi-cart-plus me-3"></i>點餐
          </RouterLink>

          <!-- 客戶專區 (CUSTOMER) -->
          <template v-if="user?.role === 'CUSTOMER'">
            <RouterLink
              :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/order-confirmation')}`"
              to="/order-confirmation"
              @click="closeMenu"
            >
              <i class="bi bi-receipt-cutoff me-3"></i>訂單頁面
            </RouterLink>
            <RouterLink
              :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/profile')}`"
              to="/profile"
              @click="closeMenu"
            >
              <i class="bi bi-person-circle me-3"></i>我的帳號
            </RouterLink>
          </template>

          <!-- 設定與維護 (OWNER) -->
          <template v-if="user?.role === 'OWNER' || user?.is_superuser">
            <div class="text-muted small fw-bold mt-4 mb-2 ms-2 text-uppercase">設定與維護</div>
            <RouterLink
              :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/products')}`"
              to="/products"
              @click="closeMenu"
            >
              <i class="bi bi-box-seam me-3"></i>餐點管理
            </RouterLink>
            <RouterLink
              :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/categories')}`"
              to="/categories"
              @click="closeMenu"
            >
              <i class="bi bi-tags me-3"></i>分類管理
            </RouterLink>
            <RouterLink
              :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/settings')}`"
              to="/settings"
              @click="closeMenu"
            >
              <i class="bi bi-gear-fill me-3"></i>商店設定
            </RouterLink>
            <RouterLink
              :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/members')}`"
              to="/members"
              @click="closeMenu"
            >
              <i class="bi bi-people-fill me-3"></i>人員管理
            </RouterLink>
            <RouterLink
              :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/statistics')}`"
              to="/statistics"
              @click="closeMenu"
            >
              <i class="bi bi-bar-chart-line me-3"></i>營業統計
            </RouterLink>
            <RouterLink
              :class="`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive('/activity-log')}`"
              to="/activity-log"
              @click="closeMenu"
            >
              <i class="bi bi-journal-text me-3"></i>操作記錄
            </RouterLink>
          </template>
        </div>
      </div>
    </div>

    <!-- Overlay 背景 -->
    <div
      v-if="isOpen"
      class="offcanvas-backdrop fade show"
      style="z-index: 1040"
      @click="closeMenu"
    ></div>
  </template>
</template>
