<script setup>
import { ref, computed, onMounted } from 'vue';
import { useMainStore } from '../stores/useStore';
import { ElMessage } from 'element-plus';
import LoadingOverlay from '../components/LoadingOverlay.vue';

const store = useMainStore();
const categories = computed(() => store.categories);
const isLoading = computed(() => store.isLoading);

const newCat = ref('');
const newColor = ref('#0d6efd');
const newIsSideDish = ref(false);
const editingId = ref(null);
const editData = ref({ name: '', color_code: '', is_side_dish: false });
const isSubmitting = ref(false);

onMounted(() => {
  if (categories.value.length === 0) store.fetchCategories();
});

const handleAdd = async () => {
  if (!newCat.value.trim()) return;
  isSubmitting.value = true;
  const params = new URLSearchParams();
  params.append('name', newCat.value.trim());
  params.append('color_code', newColor.value);
  params.append('is_side_dish', newIsSideDish.value);
  try {
    await store.addCategory(params);
    ElMessage.success('分類建立成功！');
    newCat.value = '';
    newColor.value = '#0d6efd';
    newIsSideDish.value = false;
  } catch (err) {
    ElMessage.error('建立失敗，請稍後再試');
  } finally {
    isSubmitting.value = false;
  }
};

const startEdit = (cat) => {
  editingId.value = cat.id;
  editData.value = { name: cat.name, color_code: cat.color_code, is_side_dish: cat.is_side_dish };
};

const handleUpdate = async (id) => {
  isSubmitting.value = true;
  const params = new URLSearchParams();
  params.append('name', editData.value.name);
  params.append('color_code', editData.value.color_code);
  params.append('is_side_dish', editData.value.is_side_dish);
  try {
    await store.updateCategory(id, params);
    ElMessage.success('分類更新成功！');
    editingId.value = null;
  } catch (err) {
    ElMessage.error('更新失敗，請稍後再試');
  } finally {
    isSubmitting.value = false;
  }
};

const handleDelete = async (id) => {
  if (!window.confirm('確定要刪除嗎？若此類別下有產品將無法刪除。')) return;
  isSubmitting.value = true;
  try {
    await store.deleteCategory(id);
    ElMessage.success('分類刪除成功！');
  } catch (err) {
    ElMessage.error('刪除失敗，請檢查該類別是否仍有商品');
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div class="p-3 p-md-4">
    <LoadingOverlay :show="isSubmitting" message="處理中..." />

    <div class="mb-4 mb-md-5">
      <h2 class="fw-bold text-dark fs-3">類別管理</h2>
      <p class="text-muted small mb-0">管理您的商品分類，設定代表顏色以便快速辨識。</p>
    </div>

    <div class="row g-3 g-md-4">
      <!-- 左側：新增 -->
      <div class="col-lg-4">
        <div class="card border-0 shadow-sm rounded-4 p-2 p-md-4">
          <h6 class="fw-bold mb-2 mb-md-4 d-none d-md-block">新增分類</h6>
          <div class="row g-2">
            <div class="col-8 col-md-12 mb-1 mb-md-3">
              <label class="form-label d-md-block d-none small fw-bold text-secondary">分類名稱</label>
              <input
                v-model="newCat"
                type="text"
                class="form-control form-control-sm border-light bg-light py-2"
                placeholder="名稱 (如：冷飲)"
              />
            </div>
            <div class="col-4 col-md-12 mb-1 mb-md-3">
              <label class="form-label d-md-block d-none small fw-bold text-secondary">顏色</label>
              <div class="d-flex align-items-center bg-light p-1 rounded-3">
                <input
                  v-model="newColor"
                  type="color"
                  class="form-control-color border-0 p-0 bg-transparent w-100"
                  style="height: 31px"
                />
              </div>
            </div>
            <div class="col-12 mb-2 mb-md-4">
              <div class="form-check form-switch bg-light px-2 py-1 rounded-3 d-flex align-items-center justify-content-between" style="min-height: 38px">
                <label class="form-check-label small fw-bold text-secondary ms-1" for="newIsSideDish">副餐</label>
                <input
                  v-model="newIsSideDish"
                  class="form-check-input mt-0"
                  type="checkbox"
                  role="switch"
                  id="newIsSideDish"
                />
              </div>
            </div>
            <div class="col-12">
              <button class="btn btn-primary w-100 rounded-pill fw-bold shadow-sm py-2" @click="handleAdd">
                建立分類
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 右側：列表 -->
      <div class="col-lg-8">
        <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div class="card-header bg-white p-3 p-md-4 border-0 d-flex justify-content-between align-items-center">
            <h5 class="fw-bold mb-0">目前所有類別</h5>
            <span class="badge bg-light text-dark rounded-pill px-3 py-2 border">共 {{ categories.length }} 個</span>
          </div>

          <!-- 電腦版表格 -->
          <div class="d-none d-lg-block">
            <table class="table table-hover align-middle mb-0">
              <thead class="bg-light">
                <tr>
                  <th class="px-4 py-3 border-0">顏色</th>
                  <th class="py-3 border-0">類別名稱</th>
                  <th class="py-3 border-0">副餐</th>
                  <th class="py-3 border-0 text-end px-4">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="isLoading">
                  <td colspan="4" class="text-center py-5">載入中...</td>
                </tr>
                <tr v-else v-for="cat in categories" :key="cat.id">
                  <td class="px-4">
                    <input v-if="editingId === cat.id" type="color" class="form-control-color border-0 p-0" v-model="editData.color_code" />
                    <div v-else :style="{ width: '32px', height: '32px', backgroundColor: cat.color_code, borderRadius: '8px' }"></div>
                  </td>
                  <td class="fw-bold">
                    <input v-if="editingId === cat.id" type="text" class="form-control form-control-sm" v-model="editData.name" />
                    <span v-else>{{ cat.name }}</span>
                  </td>
                  <td>
                    <div v-if="editingId === cat.id" class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" v-model="editData.is_side_dish" />
                    </div>
                    <span v-else class="badge rounded-pill" :class="cat.is_side_dish ? 'bg-info text-dark' : 'bg-light text-muted border'">
                      {{ cat.is_side_dish ? '是' : '否' }}
                    </span>
                  </td>
                  <td class="text-end px-4">
                    <div v-if="editingId === cat.id" class="btn-group">
                      <button class="btn btn-sm btn-success" @click="handleUpdate(cat.id)">儲存</button>
                      <button class="btn btn-sm btn-light" @click="editingId = null">取消</button>
                    </div>
                    <div v-else class="btn-group">
                      <button class="btn btn-sm btn-outline-light text-secondary border-0" @click="startEdit(cat)">
                        <i class="bi bi-pencil-square"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-light text-danger border-0" @click="handleDelete(cat.id)">
                        <i class="bi bi-trash3"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 手機版清單 -->
          <div class="d-lg-none p-2 p-md-3 bg-light">
            <div class="d-flex flex-column gap-2">
              <div v-for="cat in categories" :key="cat.id" class="bg-white p-3 rounded-4 shadow-sm">
                <div v-if="editingId === cat.id" class="row g-2">
                  <div class="col-3">
                    <input type="color" class="form-control form-control-color w-100" v-model="editData.color_code" />
                  </div>
                  <div class="col-9">
                    <input type="text" class="form-control form-control-sm" v-model="editData.name" />
                  </div>
                  <div class="col-12 d-flex justify-content-between align-items-center mt-2">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" v-model="editData.is_side_dish" />
                      <label class="small ms-1">副餐</label>
                    </div>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-success px-3" @click="handleUpdate(cat.id)">儲存</button>
                      <button class="btn btn-sm btn-light" @click="editingId = null">取消</button>
                    </div>
                  </div>
                </div>
                <div v-else class="d-flex align-items-center">
                  <div class="rounded-3 shadow-sm me-3" :style="{ width: '40px', height: '40px', backgroundColor: cat.color_code }"></div>
                  <div class="flex-grow-1">
                    <div class="fw-bold text-dark">{{ cat.name }}</div>
                    <span v-if="cat.is_side_dish" class="badge bg-info text-dark" style="font-size: 10px">副餐</span>
                  </div>
                  <div class="d-flex gap-1">
                    <button class="btn btn-sm btn-light text-primary rounded-circle" @click="startEdit(cat)">
                      <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn btn-sm btn-light text-danger rounded-circle" @click="handleDelete(cat.id)">
                      <i class="bi bi-trash3"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
