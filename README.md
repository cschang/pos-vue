# POS 前端系統架構文件

> **專案名稱**：vue-pos  
> **版本**：0.1.0  
> **最後更新**：2026-03-19  
> **框架**：Vue 3 + Vite（從 React 19 遷移）

---

## 一、技術棧 (Tech Stack)

| 類別 | 技術 | 版本 |
|------|------|------|
| 框架 | Vue 3 (Composition API) | 3.x |
| 路由 | Vue Router | 4.x |
| 狀態管理 | Pinia | 2.x |
| HTTP 請求 | Axios | 1.x |
| UI 元件 | Element Plus | 2.x |
| 後端儲存 | Supabase (圖片) | 2.x |
| 圖表 | Chart.js + vue-chartjs | 4.x |
| QR Code | qrcode (canvas 原生) | 1.x |
| 通知 | Element Plus `ElMessage` | — |
| 圖標 | Bootstrap Icons (CDN) | — |
| CSS 框架 | Bootstrap 5 (CDN) | — |
| 建置工具 | Vite | 6.x |

---

## 二、目錄結構

```
src/
├── api/                    # API 層
│   ├── axiosInstance.js     # Axios 實例 (攔截器、Token 刷新)
│   ├── config.js            # API 端點集中管理
│   └── supabase.js          # Supabase 客戶端 (圖片上傳)
│
├── components/             # 共用元件
│   ├── Navbar.vue           # 導覽列 (角色驅動選單)
│   ├── LoadingOverlay.vue   # 全頁載入遮罩 (使用 Teleport)
│   ├── OrderModal.vue       # 訂單彈窗 (使用 Teleport)
│   ├── ProductFormModal.vue # 商品編輯彈窗 (使用 Teleport)
│   └── OrderManagement/     # 訂單管理子元件
│       ├── OrderCard.vue    # 訂單卡片
│       ├── OrderStats.vue   # 訂單統計摘要
│       └── QRModal.vue      # QR Code 彈窗
│
├── constants/              # 常數定義
│   └── orderStatus.js       # 訂單狀態流 (pending→preparing→finished)
│
├── router/                 # 路由設定
│   └── index.js             # Vue Router + Navigation Guards (權限控制)
│
├── stores/                 # 狀態管理
│   └── useStore.js          # Pinia 全域 Store (Composition API 風格)
│
├── views/                  # 頁面元件
│   ├── LoginPage.vue         # 登入頁
│   ├── RegisterPage.vue      # 註冊頁
│   ├── OrderPage.vue         # 客人點餐頁 (公開)
│   ├── OrderConfirmationPage.vue # 訂單確認頁 (公開)
│   ├── CustomerProfilePage.vue   # 客人個人頁
│   ├── OrderManagementPage.vue   # 訂單管理 (店家)
│   ├── ProductPage.vue       # 商品管理 (店家)
│   ├── CategoryManagerPage.vue   # 分類管理 (店家)
│   ├── OrderingQRCodePage.vue    # QR Code 產生器 (店家)
│   ├── StoreSettingsPage.vue     # 店家設定
│   ├── MemberManagement.vue  # 會員管理 (僅 OWNER)
│   ├── StatisticsPage.vue    # 統計報表 (店家)
│   └── ActivityLogPage.vue   # 操作記錄 (店家)
│
├── App.vue                 # 根元件 (loading 狀態 + RouterView)
└── main.js                 # 入口 (初始化 Pinia / Vue Router / Element Plus)
```

---

## 三、系統架構圖

```mermaid
graph TB
    subgraph 客戶端["🖥️ Vue 3 SPA (Vite)"]
        App["App.vue<br/>(loading 狀態 + RouterView)"]
        Main["main.js<br/>(Pinia / Router / ElementPlus 初始化)"]
        Navbar["Navbar.vue<br/>(角色驅動選單)"]

        subgraph Router["🗺️ Vue Router"]
            Guard["Navigation Guard<br/>(beforeEach 權限控制)"]
            Public["公開路由<br/>LoginPage / RegisterPage<br/>OrderPage / OrderConfirmationPage"]
            Protected["受保護路由<br/>OrderManagement / ProductPage<br/>CategoryManager / StoreSettings<br/>Statistics / MemberManagement"]
            Customer["客戶路由<br/>CustomerProfilePage"]
        end

        subgraph Components["🧩 Components"]
            OrderModal["OrderModal.vue<br/>(Teleport)"]
            ProductFormModal["ProductFormModal.vue<br/>(Teleport)"]
            OrderCard
            LoadingOverlay["LoadingOverlay.vue<br/>(Teleport)"]
        end

        Store["Pinia Store<br/>(stores/useStore.js)"]

        subgraph API_Layer["🔌 API Layer"]
            AxiosInstance["axiosInstance.js<br/>(攔截器 & Token 刷新)"]
            Config["config.js<br/>(端點管理)"]
            SupabaseClient["supabase.js<br/>(圖片儲存)"]
        end
    end

    subgraph Backend["☁️ Django Backend"]
        ProductAPI["/api/v1/product/*"]
        OrderAPI["/api/v1/order/*"]
        StoreAPI["/api/v1/store/*"]
        UserAPI["/api/v1/user/*"]
    end

    subgraph External["🗄️ External"]
        SupabaseStorage["Supabase Storage<br/>(商品圖片)"]
    end

    Main --> App
    App --> Router
    App --> Navbar
    Guard --> Router
    Router --> Components
    Components --> Store
    Store --> AxiosInstance
    AxiosInstance --> Config
    AxiosInstance --> Backend
    SupabaseClient --> SupabaseStorage
```

---

## 四、路由架構

### 公開路由 (無需驗證)

| 路徑 | 頁面 | 說明 |
|------|------|------|
| `/` | LoginPage | 登入頁 (首頁) |
| `/register` | RegisterPage | 註冊頁 |
| `/orders` | OrderPage | 客人點餐 (透過 `?session_token=` 進入) |
| `/order-confirmation` | OrderConfirmationPage | 訂單確認 (含營業時間檢查) |

### 受保護路由 (需登入)

| 路徑 | 頁面 | 角色限制 | 說明 |
|------|------|---------|------|
| `/profile` | CustomerProfilePage | 所有登入用戶 | 客人個人檔案 |
| `/order-management` | OrderManagementPage | 店家 | 即時訂單管理 |
| `/products` | ProductPage | 店家 | 商品 CRUD |
| `/categories` | CategoryManagerPage | 店家 | 分類管理 |
| `/qr-generator` | OrderingQRCodePage | 店家 | 產生點餐 QR Code |
| `/settings` | StoreSettingsPage | 店家 | 營業時間 & 折扣設定 |
| `/members` | MemberManagement | **僅 OWNER** | 會員管理 |
| `/statistics` | StatisticsPage | 店家 | 營收統計 |
| `/activity-log` | ActivityLogPage | 店家 | 操作記錄 |

### 權限控制機制（Navigation Guard）

```mermaid
flowchart TD
    A["用戶訪問受保護路由"] --> B{"已登入?"}
    B -- 否 --> C["導向 /"]
    B -- 是 --> D{"user 資料已載入?"}
    D -- 否 --> E["顯示 '權限驗證中...'"]
    D -- 是 --> F{"角色符合 allowedRoles?"}
    F -- 否 --> G{"是 CUSTOMER?"}
    G -- 是 --> H["導向 /profile"]
    G -- 否 --> I["alert + 導向首頁"]
    F -- 是 --> J["✅ 顯示頁面"]
```

> React 的 `<ProtectedRoute>` 元件已改為 Vue Router 的 `router.beforeEach` Navigation Guard，邏輯完全等價。

---

## 五、狀態管理 (Pinia Store)

> 原 Zustand `useStore.js` 已遷移至 Pinia Composition API 風格的 `defineStore`。

### State 結構

```javascript
// stores/useStore.js
defineStore('main', () => {
  // 🔐 驗證狀態
  const isAuthenticated = ref(false)   // 是否已登入
  const userToken = ref(null)          // JWT Access Token
  const user = ref(null)               // 使用者資訊 { role, store_name, ... }
  const members = ref([])              // 會員列表
  const isReady = ref(false)           // App 初始化完成

  // 🏪 店家設定
  const storeSettings = ref({
    store_name, is_manual_closed,
    open_time_1, close_time_1,
    open_time_2, close_time_2,
    member_discount, non_member_discount,
    member_cumulative_spending, non_member_cumulative_spending,
  })

  // 📦 商品 & 分類
  const products = ref([])
  const categories = ref([])

  // 🛒 購物車
  const cart = ref([])

  // 📋 訂單
  const orders = ref([])
  const historyOrders = ref([])
})
```

### Actions 分類

| 分類 | Actions | 說明 |
|------|---------|------|
| **初始化** | `initialize`, `initAppData`, `initCommon`, `fetchInitialData` | App 啟動時的身分驗證與資料載入 |
| **驗證** | `login`, `logout`, `refreshToken`, `registerUser`, `checkAuth` | JWT 登入/登出/刷新 |
| **用戶** | `fetchUserProfile`, `fetchMembers`, `addMember`, `updateMember`, `deleteMember` | 用戶資料與會員 CRUD |
| **商品** | `fetchProducts`, `addProduct`, `updateProduct`, `deleteProduct`, `syncProducts` | 商品 CRUD + 批次同步 |
| **分類** | `fetchCategories`, `addCategory`, `updateCategory`, `deleteCategory` | 分類 CRUD |
| **訂單** | `addOrder`, `fetchOrders`, `updateOrder`, `deleteOrder`, `fetchHistoryOrders` | 訂單操作 + 歷史查詢 |
| **購物車** | `addToCart`, `removeFromCart`, `clearCart` | 本地購物車管理 |
| **店家** | `fetchStoreSettings`, `updateStoreSettings`, `setStoreInfo` | 店家設定 CRUD |
| **QR Code** | `genQrCode`, `qrCodeGen`, `qrCodeVaild` | 點餐 Session 產生與驗證 |
| **統計** | `fetchOrdersSummary` | 營收報表 |
| **記錄** | `fetchActivityLogs` | 操作審計日誌 |

---

## 六、API 架構

### 端點分類

```
VITE_BASE_URL/api/v1/
├── product/
│   ├── products/             GET     取得所有商品
│   ├── products/add/         POST    新增商品
│   ├── products/update/:id/  PUT     更新商品
│   ├── products/delete/:id/  DELETE  刪除商品
│   ├── products/sync-storage/ POST  同步 Supabase 圖片
│   ├── categories/           GET     取得所有分類
│   ├── categories/add        POST    新增分類
│   ├── categories/update/:id/ PUT    更新分類
│   ├── categories/delete/:id/ DELETE 刪除分類
│   └── commons               GET     取得共用資料
│
├── order/
│   ├── /                     GET     取得所有訂單
│   ├── add/                  POST    新增訂單
│   ├── update/               PUT     更新訂單狀態
│   ├── delete/:id/           DELETE  刪除訂單
│   ├── history/:token        GET     查詢歷史訂單 (by Session)
│   ├── summary/:params       GET     營收統計
│   ├── generate-session/     POST    產生點餐 Session
│   └── validate-token/       POST    驗證 Session Token
│
├── store/
│   └── settings/:token       GET/PUT 店家設定
│
└── user/
    ├── me/                   GET     當前用戶資訊
    ├── token/                POST    JWT 登入
    ├── token/refresh/        POST    JWT 刷新
    ├── check_auth/           GET     驗證登入狀態
    ├── register/             POST    註冊
    ├── members/              GET     會員列表
    └── members/:id/          DELETE  刪除會員
```

### 雙重驗證機制

```mermaid
flowchart LR
    subgraph JWT["JWT 驗證 (店家/會員)"]
        Login["POST /token/"] --> AccessToken["Access Token<br/>(localStorage)"]
        AccessToken --> Expired{"Token 過期?"}
        Expired -- 是 --> Refresh["POST /token/refresh/"]
        Refresh --> NewToken["新 Access Token"]
        Refresh -- 失敗 --> Logout["清除 Token → /"]
    end

    subgraph Session["Session 驗證 (店內客人)"]
        QR["掃描 QR Code"] --> SessionToken["Session Token<br/>(URL 參數)"]
        SessionToken --> Validate["POST /validate-token/"]
        Validate --> OrderPage["進入點餐頁"]
    end
```

| 特性 | JWT (店家/會員) | Session (店內客人) |
|------|----------------|-------------------|
| 取得方式 | 帳密登入 | 掃描 QR Code |
| 儲存位置 | localStorage | URL 參數 (`?session_token=`) |
| 刷新機制 | Refresh Token 自動刷新 | 無 (過期需重新掃碼) |
| 適用頁面 | 管理後台 | `/orders`, `/order-confirmation` |

---

## 七、訂單狀態流

```mermaid
stateDiagram-v2
    [*] --> pending : 客人送出訂單
    pending --> preparing : 店家按「開始製作」
    preparing --> finished : 店家按「完成出餐」
    pending --> cancelled : 店家取消
    preparing --> cancelled : 店家取消
```

| 狀態 | 標籤 | 顏色 | 操作按鈕 |
|------|------|------|---------|
| `pending` | 新訂單 | 🔴 danger | 開始製作 |
| `preparing` | 製作中 | 🔵 primary | 完成出餐 |
| `finished` | 已完成 | 🟢 success | — |
| `cancelled` | 已取消 | ⚪ secondary | — |

---

## 八、核心流程

### 客人點餐流程

```mermaid
sequenceDiagram
    participant Owner as 店家
    participant System as 系統
    participant Guest as 客人

    Owner->>System: 產生 QR Code (generate-session)
    System-->>Owner: 回傳 Session Token + QR Code
    Owner->>Guest: 展示 QR Code
    Guest->>System: 掃碼 → /orders?session_token=xxx
    System->>System: validate-token 驗證
    System-->>Guest: 載入菜單 & 歷史訂單
    Guest->>Guest: 選擇餐點 → 加入購物車
    Guest->>System: 送出訂單 (add / update)
    System-->>Guest: 導向 /order-confirmation
    Guest->>System: 繼續加點 → 回到 /orders
```

### App 初始化流程

```mermaid
sequenceDiagram
    participant main as main.js
    participant App as App.vue
    participant Store as Pinia Store
    participant API as Backend API

    main->>Store: initialize()
    Store->>API: checkAuth() / validateToken()

    alt 已登入用戶 (JWT)
        API-->>Store: user 資料
        Store->>API: fetchInitialData()
        API-->>Store: 商品 + 分類
        Store->>Store: isReady = true
    else 店內客人 (Session)
        API-->>Store: session 驗證結果
        Store->>API: initCommon(session_token)
        API-->>Store: 商品 + 分類 + 店家資訊
        Store->>Store: isReady = true
    else 未登入
        Store->>Store: isReady = true
    end

    main->>App: mount()
    App->>App: 監聽 isReady → 顯示 RouterView
```

---

## 九、Vue 3 關鍵遷移對照

| React 概念 | Vue 3 等價 |
|-----------|-----------|
| `useState` | `ref()` / `reactive()` |
| `useMemo` | `computed()` |
| `useEffect` | `onMounted()` / `watch()` |
| `useRef` | `ref()` (DOM) |
| `React.memo` | `computed` + 元件不重渲染特性 |
| `useContext` | Pinia Store (`useMainStore()`) |
| `ReactDOM.createPortal` | `<Teleport to="body">` |
| `React.Fragment` | `<template>` |
| `props.children` | `<slot>` |
| `onChange={fn}` | `@input="fn"` / `v-model` |
| `className` | `class` |

---

## 十、店家設定

| 設定欄位 | 型別 | 說明 |
|---------|------|------|
| `store_name` | string | 店家名稱 |
| `is_manual_closed` | boolean | 手動關店 |
| `open_time_1` / `close_time_1` | string (HH:MM) | 第一段營業時間 |
| `open_time_2` / `close_time_2` | string (HH:MM) | 第二段營業時間 |
| `member_discount` | number | 會員折扣金額 |
| `non_member_discount` | number | 非會員折扣金額 |
| `member_cumulative_spending` | number | 會員累積消費門檻 |
| `non_member_cumulative_spending` | number | 非會員累積消費門檻 |

營業時間會在 **OrderConfirmationPage** 中進行即時判斷，若當前時間不在任一營業時段內，顯示「目前店休中」頁面。

---

## 十一、外部服務整合

### Supabase

- **用途**：商品圖片儲存
- **SDK**：`@supabase/supabase-js`
- **配置**：透過環境變數 `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`
- **同步**：`syncProducts()` 將本地圖片批次上傳至 Supabase Storage

### 環境變數

| 變數 | 說明 |
|------|------|
| `VITE_BASE_URL` | Django 後端 API 根路徑 |
| `VITE_SUPABASE_URL` | Supabase 專案 URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase Anonymous Key |
