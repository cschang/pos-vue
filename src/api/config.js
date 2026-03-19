const API_ROOT = `${import.meta.env.VITE_BASE_URL}/api/v1`;
const PRODUCT_URL = `${API_ROOT}/product`;
const ORDER_URL = `${API_ROOT}/order`;
const SETTING_URL = `${API_ROOT}/store`;
const USER_URL = `${API_ROOT}/user`;
const LOG_URL = `${API_ROOT}/log`;

export const API_ENDPOINTS = {
  PRODUCTS_GET: `${PRODUCT_URL}/products/`,
  PRODUCTS_ADD: `${PRODUCT_URL}/products/add/`,
  PRODUCTS_DELETE: (id) => `${PRODUCT_URL}/products/delete/${id}/`,
  PRODUCTS_UPDATE: (id) => `${PRODUCT_URL}/products/update/${id}/`,
  PRODUCTS_SYNC: `${PRODUCT_URL}/products/sync-storage/`,

  CATEGORIES_GET: `${PRODUCT_URL}/categories/`,
  CATEGORIES_ADD: `${PRODUCT_URL}/categories/add`,
  CATEGORIES_UPDATE: (id) => `${PRODUCT_URL}/categories/update/${id}/`,
  CATEGORIES_DELETE: (id) => `${PRODUCT_URL}/categories/delete/${id}/`,

  COMMONS: `${PRODUCT_URL}/commons`,

  ORDERS_GET: `${ORDER_URL}/`,
  ORDERS_ADD: `${ORDER_URL}/add/`,
  ORDERS_UPDATE: `${ORDER_URL}/update/`,
  ORDERS_DELETE: (id) => `${ORDER_URL}/delete/${id}/`,
  ORDERS_HISTORY: (token) => `${ORDER_URL}/history${token}`,
  ORDERS_SUMMARY: (params) => `${ORDER_URL}/summary/${params}`,

  QRCODE_GEN: `${ORDER_URL}/generate-session/`,
  QRCODE_VALID: `${ORDER_URL}/validate-token/`,

  STORE_SETTING: (token) => `${SETTING_URL}/settings/${token}`,
  USER_ME: `${USER_URL}/me/`,
  MEMBERS: `${USER_URL}/members/`,
  MEMBER_DELETE: (id) => `${USER_URL}/members/${id}/`,
  TOKEN_ACCESS: `${USER_URL}/token/`,
  TOKEN_REFRESH: `${USER_URL}/token/refresh/`,
  CHECK_AUTH: `${USER_URL}/check_auth/`,
  REGISTER: `${USER_URL}/register/`,
  LOG_GET: `${LOG_URL}/list`,
};

export default PRODUCT_URL;
