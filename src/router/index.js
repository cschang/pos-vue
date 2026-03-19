import { createRouter, createWebHistory } from 'vue-router';
import { useMainStore } from '../stores/useStore';

// 公開頁面
import LoginPage from '../views/LoginPage.vue';
import RegisterPage from '../views/RegisterPage.vue';
import OrderPage from '../views/OrderPage.vue';
import OrderConfirmationPage from '../views/OrderConfirmationPage.vue';

// 受保護頁面
import CustomerProfilePage from '../views/CustomerProfilePage.vue';
import OrderManagementPage from '../views/OrderManagementPage.vue';
import ProductPage from '../views/ProductPage.vue';
import CategoryManagerPage from '../views/CategoryManagerPage.vue';
import OrderingQRCodePage from '../views/OrderingQRCodePage.vue';
import StoreSettingsPage from '../views/StoreSettingsPage.vue';
import MemberManagement from '../views/MemberManagement.vue';
import StatisticsPage from '../views/StatisticsPage.vue';
import ActivityLogPage from '../views/ActivityLogPage.vue';

const routes = [
  // 公開路由
  { path: '/', component: LoginPage },
  { path: '/register', component: RegisterPage },
  { path: '/orders', component: OrderPage },
  { path: '/order-confirmation', component: OrderConfirmationPage },

  // 受保護路由
  {
    path: '/profile',
    component: CustomerProfilePage,
    meta: { requiresAuth: true },
  },
  {
    path: '/order-management',
    component: OrderManagementPage,
    meta: { requiresAuth: true, allowedRoles: ['STAFF', 'OWNER'] },
  },
  {
    path: '/products',
    component: ProductPage,
    meta: { requiresAuth: true, allowedRoles: ['OWNER'] },
  },
  {
    path: '/categories',
    component: CategoryManagerPage,
    meta: { requiresAuth: true, allowedRoles: ['OWNER'] },
  },
  {
    path: '/qr-generator',
    component: OrderingQRCodePage,
    meta: { requiresAuth: true, allowedRoles: ['STAFF', 'OWNER'] },
  },
  {
    path: '/settings',
    component: StoreSettingsPage,
    meta: { requiresAuth: true, allowedRoles: ['OWNER'] },
  },
  {
    path: '/members',
    component: MemberManagement,
    meta: { requiresAuth: true, allowedRoles: ['OWNER'] },
  },
  {
    path: '/statistics',
    component: StatisticsPage,
    meta: { requiresAuth: true, allowedRoles: ['OWNER'] },
  },
  {
    path: '/activity-log',
    component: ActivityLogPage,
    meta: { requiresAuth: true, allowedRoles: ['OWNER'] },
  },
  // 404 → 首頁
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const store = useMainStore();

  if (!to.meta.requiresAuth) {
    return next();
  }

  // 1. 未登入
  if (!store.isAuthenticated && !store.userToken) {
    return next({ path: '/', state: { from: to.path } });
  }

  // 2. 登入中，user 資料尚未載入
  if (store.isAuthenticated && !store.user) {
    return next();
  }

  // 3. 角色檢查
  const allowedRoles = to.meta.allowedRoles;
  if (allowedRoles && !allowedRoles.includes(store.user?.role) && !store.user?.is_superuser) {
    if (store.user?.role === 'CUSTOMER') {
      return next({ path: '/profile' });
    }
    alert('您沒有訪問此頁面的權限');
    return next({ path: '/' });
  }

  next();
});

export default router;
