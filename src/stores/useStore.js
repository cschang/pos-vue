import { defineStore } from 'pinia';
import { ref } from 'vue';
import axiosInstance from '../api/axiosInstance';
import { API_ENDPOINTS } from '../api/config';

export const useMainStore = defineStore('main', () => {
  // --- State ---
  const products = ref([]);
  const categories = ref([]);
  const cart = ref([]);
  const orders = ref([]);
  const historyOrders = ref([]);
  const isLoading = ref(false);
  const spicyList = ref([]);
  const tableList = ref([]);
  const takeOutList = ref([]);
  const isAuthenticated = ref(!!localStorage.getItem('token'));
  const user = ref(null);
  const userToken = ref(localStorage.getItem('token') || null);
  const members = ref([]);
  const storeSettings = ref({
    store_name: '姨媽臭臭鍋',
    is_manual_closed: false,
    open_time_1: '',
    close_time_1: '',
    open_time_2: '',
    close_time_2: '',
    member_discount: '',
    non_member_discount: '',
    member_cumulative_spending: '',
    non_member_cumulative_spending: '',
  });
  const isReady = ref(false);
  const storeInfo = ref(null);

  // --- Actions ---
  function setStoreInfo(info) {
    storeInfo.value = info;
  }
  function setIsReady(status) {
    isReady.value = status;
  }

  async function initialize() {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await axiosInstance.get(API_ENDPOINTS.CHECK_AUTH);
      const data = res.data;

      if (data.is_authenticated) {
        storeInfo.value = { id: data.store_id };
        isReady.value = true;
        user.value = data;
      } else {
        isReady.value = false;
      }
    } catch (err) {
      isReady.value = false;
    } finally {
      isReady.value = true;
    }
  }

  async function fetchHistoryOrders(token) {
    try {
      const param = token ? `?session_token=${token}` : '';
      const response = await axiosInstance.get(API_ENDPOINTS.ORDERS_HISTORY(param));
      if (response.data.status === 'success') {
        historyOrders.value = response.data.orders || [];
        return {
          success: true,
          dining_type: response.data.dining_type,
          dining_number: response.data.dining_number,
          session_token: response.data.session_token,
          orders: response.data.orders || [],
          order_status: response.data.order_status,
        };
      }
      return { success: false };
    } catch (err) {
      console.error('無法抓取歷史訂單', err);
      return { success: false };
    }
  }

  async function fetchStoreSettings(token) {
    try {
      const param = token ? `?session_token=${token}` : '';
      const res = await axiosInstance.get(API_ENDPOINTS.STORE_SETTING(param));
      storeSettings.value = res.data;
    } catch (err) {
      console.error('無法取得商店設定', err);
    }
  }

  async function updateStoreSettings(newSettings) {
    const res = await axiosInstance.patch(API_ENDPOINTS.STORE_SETTING(''), newSettings);
    storeSettings.value = { ...storeSettings.value, ...newSettings };
    return res;
  }

  function checkAuth() {
    isAuthenticated.value = !!localStorage.getItem('token');
  }

  async function fetchMembers() {
    isLoading.value = true;
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.MEMBERS);
      members.value = res.data;
    } catch (err) {
      console.error('獲取成員失敗', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function addMember(memberData) {
    try {
      const res = await axiosInstance.post(API_ENDPOINTS.MEMBERS, memberData);
      members.value = [...members.value, res.data];
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data
        ? Object.values(err.response.data).flat()[0]
        : '新增失敗';
      return { success: false, message: errorMsg };
    }
  }

  async function updateMember(id, memberData) {
    try {
      const url = `${API_ENDPOINTS.MEMBERS}${id}/`;
      const res = await axiosInstance.patch(url, memberData);
      members.value = members.value.map((m) => (m.id === id ? res.data : m));
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data
        ? Object.values(err.response.data).flat()[0]
        : '更新失敗';
      return { success: false, message: errorMsg };
    }
  }

  async function deleteMember(id) {
    try {
      await axiosInstance.delete(API_ENDPOINTS.MEMBER_DELETE(id));
      members.value = members.value.filter((m) => m.id !== id);
      return { success: true };
    } catch (err) {
      return { success: false };
    }
  }

  async function login(username, password) {
    try {
      const res = await axiosInstance.post(API_ENDPOINTS.TOKEN_ACCESS, { username, password });
      const { access, refresh, user: userData } = res.data;
      localStorage.setItem('token', access);
      localStorage.setItem('refresh_token', refresh);
      isAuthenticated.value = true;
      user.value = userData;
      userToken.value = access;
      return { success: true };
    } catch (err) {
      return { success: false, message: '帳號或密碼錯誤' };
    }
  }

  function logout() {
    localStorage.clear();
    isAuthenticated.value = false;
    user.value = null;
    userToken.value = null;
    window.location.href = '/';
  }

  async function refreshToken(refreshTokenVal) {
    try {
      return await axiosInstance.post(API_ENDPOINTS.TOKEN_REFRESH, { refreshToken: refreshTokenVal });
    } catch (err) {
      return { success: false, message: '帳號或密碼錯誤' };
    }
  }

  async function registerUser(userData) {
    try {
      const res = await axiosInstance.post(API_ENDPOINTS.MEMBERS, userData);
      return { success: true, data: res.data };
    } catch (err) {
      console.error('註冊失敗', err);
      return {
        success: false,
        message: err.response?.data?.message || err.message || '註冊失敗',
      };
    }
  }

  async function fetchUserProfile() {
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.USER_ME);
      user.value = res.data;
      return { success: true, data: res.data };
    } catch (err) {
      console.error('無法取得使用者資料', err);
      return { success: false, message: '無法取得使用者資料' };
    }
  }

  async function fetchOrdersSummary(startDate, endDate) {
    try {
      const res = await axiosInstance.get(
        API_ENDPOINTS.ORDERS_SUMMARY(`?start_date=${startDate}&end_date=${endDate}`)
      );
      return { success: true, data: res.data };
    } catch (err) {
      console.error('無法取得統計資料', err);
      return { success: false, message: err.response?.data?.message || '無法取得統計資料' };
    }
  }

  async function genQrCode() {
    try {
      return await axiosInstance.post(API_ENDPOINTS.QRCODE_GEN, {});
    } catch (err) {
      return { success: false, message: 'qrcode產生失敗' };
    }
  }

  async function qrCodeVaild(token) {
    try {
      return await axiosInstance.post(API_ENDPOINTS.QRCODE_VALID, token);
    } catch (err) {
      return { success: false, message: 'qrcode驗證失敗' };
    }
  }

  async function qrCodeGen() {
    try {
      return axiosInstance.post(API_ENDPOINTS.QRCODE_GEN);
    } catch (err) {
      console.error('GEN CODE fail', err);
      throw err;
    }
  }

  async function initAppData() {
    try {
      const [prodRes, catRes] = await Promise.all([
        axiosInstance.get(API_ENDPOINTS.PRODUCTS_GET),
        axiosInstance.get(API_ENDPOINTS.CATEGORIES_GET),
      ]);
      const params = new URLSearchParams();
      params.append('names[]', 'spicy');
      params.append('names[]', 'table');
      params.append('names[]', 'take_out');
      const response = await axiosInstance.post(API_ENDPOINTS.COMMONS, params);
      const { spicy, table, take_out } = response.data;
      products.value = prodRes.data.data;
      categories.value = catRes.data.data;
      spicyList.value = spicy.sort((a, b) => a.order - b.order);
      tableList.value = table.sort((a, b) => a.order - b.order);
      takeOutList.value = take_out.sort((a, b) => a.order - b.order);
    } catch (err) {
      console.error('初始化失敗', err);
    }
  }

  async function initCommon(session_token) {
    try {
      const payload = { names: ['spicy', 'table', 'take_out'], session_token };
      const response = await axiosInstance.post(API_ENDPOINTS.COMMONS, payload);
      const { data } = response.data;
      spicyList.value = (data.spicy || []).sort((a, b) => a.order - b.order);
      tableList.value = (data.table || []).sort((a, b) => a.order - b.order);
      takeOutList.value = (data.take_out || []).sort((a, b) => a.order - b.order);
    } catch (err) {
      console.error('初始化公用資料失敗:', err.response?.data?.message || err.message);
    }
  }

  async function fetchInitialData() {
    isLoading.value = true;
    try {
      const [prodRes, catRes] = await Promise.all([
        axiosInstance.get(API_ENDPOINTS.PRODUCTS_GET),
        axiosInstance.get(API_ENDPOINTS.CATEGORIES_GET),
      ]);
      products.value = prodRes.data.data;
      categories.value = catRes.data.data;
    } catch (err) {
      console.error('初始化資料失敗', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchProducts(session_token) {
    isLoading.value = true;
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.PRODUCTS_GET, {
        params: session_token ? { session_token } : {},
      });
      products.value = res.data.data;
    } catch (err) {
      console.error(err);
    } finally {
      isLoading.value = false;
    }
  }

  async function addProduct(params) {
    try {
      await axiosInstance.post(API_ENDPOINTS.PRODUCTS_ADD, params);
      await fetchProducts();
    } catch (err) {
      console.error('新增商品失敗', err);
      throw err;
    }
  }

  async function updateProduct(id, params) {
    try {
      await axiosInstance.post(API_ENDPOINTS.PRODUCTS_UPDATE(id), params);
      await fetchProducts();
    } catch (err) {
      console.error(err);
    }
  }

  async function deleteProduct(productId) {
    await axiosInstance.delete(API_ENDPOINTS.PRODUCTS_DELETE(productId));
    products.value = products.value.filter((p) => p.id !== productId);
  }

  async function syncProducts() {
    isLoading.value = true;
    const res = await axiosInstance.get(API_ENDPOINTS.PRODUCTS_SYNC);
    await fetchInitialData();
    isLoading.value = false;
    return res.data.message;
  }

  async function fetchCategories(session_token) {
    isLoading.value = true;
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.CATEGORIES_GET, {
        params: session_token ? { session_token } : {},
      });
      categories.value = res.data.data;
    } catch (err) {
      console.error(err);
    } finally {
      isLoading.value = false;
    }
  }

  async function addCategory(params) {
    try {
      await axiosInstance.post(API_ENDPOINTS.CATEGORIES_ADD, params);
      await fetchCategories();
    } catch (err) {
      console.error('新增分類失敗', err);
      throw err;
    }
  }

  async function updateCategory(productId, params) {
    try {
      await axiosInstance.post(API_ENDPOINTS.CATEGORIES_UPDATE(productId), params);
      const updatedFields = Object.fromEntries(params.entries());
      updatedFields.is_side_dish = String(updatedFields.is_side_dish).toLowerCase() === 'true';
      categories.value = categories.value.map((cat) =>
        cat.id === productId ? { ...cat, ...updatedFields } : cat
      );
    } catch (err) {
      console.error(err);
    }
  }

  async function deleteCategory(categoryId) {
    try {
      isLoading.value = true;
      await axiosInstance.delete(API_ENDPOINTS.CATEGORIES_DELETE(categoryId));
      categories.value = categories.value.filter((cat) => cat.id !== categoryId);
      return { success: true };
    } catch (err) {
      console.error('刪除分類失敗', err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  // Cart
  function addToCart(orderDetail) {
    cart.value = [...cart.value, { ...orderDetail, cartId: Date.now() }];
  }
  function removeFromCart(cartId) {
    cart.value = cart.value.filter((item) => item.cartId !== cartId);
  }
  function clearCart() {
    cart.value = [];
  }

  // Orders
  async function addOrder(params) {
    try {
      return await axiosInstance.post(API_ENDPOINTS.ORDERS_ADD, params);
    } catch (err) {
      console.error('新增訂單失敗', err);
      throw err;
    }
  }

  async function fetchOrders() {
    isLoading.value = true;
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.ORDERS_GET);
      orders.value = res.data.results || res.data;
    } catch (err) {
      console.error(err);
    } finally {
      isLoading.value = false;
    }
  }

  async function updateOrder({ session_token, status: newStatus, order, items = [], dining_type, dining_number } = {}) {
    try {
      const payload = { session_token };
      if (newStatus) payload.status = newStatus;
      if (items.length > 0) payload.items = items;
      if (dining_type) payload.dining_type = dining_type;
      if (dining_number) payload.dining_number = dining_number;
      if (order.discount) payload.discount = order.discount;
      if (order.created_by) payload.created_by = order.created_by;

      const response = await axiosInstance.post(API_ENDPOINTS.ORDERS_UPDATE, payload);
      await fetchOrders();
      return response;
    } catch (err) {
      console.error('更新訂單失敗:', err);
      throw err;
    }
  }

  async function deleteOrder(orderId) {
    if (!window.confirm('確定要刪除這筆訂單嗎？')) return;
    try {
      await axiosInstance.delete(API_ENDPOINTS.ORDERS_DELETE(orderId));
      orders.value = orders.value.filter((o) => o.id !== orderId);
    } catch (err) {
      alert('刪除失敗');
    }
  }

  async function fetchActivityLogs(startDate, endDate) {
    try {
      const params = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      const res = await axiosInstance.get(API_ENDPOINTS.LOG_GET, { params });
      return { success: true, data: res.data };
    } catch (err) {
      console.error('無法取得操作記錄', err);
      return { success: false };
    }
  }

  return {
    // State
    products, categories, cart, orders, historyOrders, isLoading,
    spicyList, tableList, takeOutList, isAuthenticated, user, userToken,
    members, storeSettings, isReady, storeInfo,
    // Actions
    setStoreInfo, setIsReady, initialize, fetchHistoryOrders, fetchStoreSettings,
    updateStoreSettings, checkAuth, fetchMembers, addMember, updateMember, deleteMember,
    login, logout, refreshToken, registerUser, fetchUserProfile, fetchOrdersSummary,
    genQrCode, qrCodeVaild, qrCodeGen, initAppData, initCommon, fetchInitialData,
    fetchProducts, addProduct, updateProduct, deleteProduct, syncProducts,
    fetchCategories, addCategory, updateCategory, deleteCategory,
    addToCart, removeFromCart, clearCart,
    addOrder, fetchOrders, updateOrder, deleteOrder,
    fetchActivityLogs,
  };
});
