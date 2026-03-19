<script setup>
import { ref, watch } from 'vue';
import { useMainStore } from '../stores/useStore';
import { ElMessage } from 'element-plus';

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  product: { type: Object, default: null },
  categories: { type: Array, default: () => [] },
});
const emit = defineEmits(['close']);

const store = useMainStore();

const formData = ref({ name: '', price: '', categoryId: '' });
const imageFile = ref(null);
const preview = ref(null);
const isSubmitting = ref(false);

watch(
  () => [props.isOpen, props.product],
  ([isOpen, product]) => {
    if (isOpen) {
      if (product) {
        formData.value = { name: product.name, price: product.price, categoryId: product.category.id };
        preview.value = product.image_url;
        imageFile.value = null;
      } else {
        formData.value = { name: '', price: '', categoryId: '' };
        preview.value = null;
        imageFile.value = null;
      }
    }
  }
);

const handleImageChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    imageFile.value = file;
    preview.value = URL.createObjectURL(file);
  }
};

const handleSubmit = async () => {
  if (isSubmitting.value) return;
  isSubmitting.value = true;

  try {
    const data = new FormData();
    data.append('name', formData.value.name);
    data.append('price', formData.value.price);
    data.append('category', formData.value.categoryId);

    if (imageFile.value) {
      // 簡單壓縮（若有 browser-image-compression 可加入）
      data.append('image', imageFile.value, imageFile.value.name);
    }

    if (props.product) {
      await store.updateProduct(props.product.id, data);
      ElMessage.success('更新成功！');
    } else {
      await store.addProduct(data);
      ElMessage.success('新增成功！');
    }
    emit('close');
  } catch (err) {
    ElMessage.error(`儲存失敗：${err.response?.data?.message || err.message}`);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="modal show d-block"
      tabindex="-1"
      style="background-color: rgba(0,0,0,0.5); z-index: 1050"
    >
      <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content border-0 shadow-lg rounded-4">
          <div class="modal-header p-4">
            <h5 class="modal-title fw-bold">{{ product ? '編輯產品' : '新增產品' }}</h5>
            <button type="button" class="btn-close" @click="emit('close')"></button>
          </div>
          <div class="modal-body p-4 pt-0">
            <form id="productForm" @submit.prevent="handleSubmit">
              <div class="row mb-3 align-items-center">
                <label class="col-3 form-label small fw-bold mb-0">產品名稱</label>
                <div class="col-9">
                  <input v-model="formData.name" type="text" class="form-control" required />
                </div>
              </div>
              <div class="row mb-3 align-items-center">
                <label class="col-3 form-label small fw-bold mb-0">價格</label>
                <div class="col-9">
                  <input v-model="formData.price" type="number" class="form-control" required />
                </div>
              </div>
              <div class="row mb-3 align-items-center">
                <label class="col-3 form-label small fw-bold mb-0">類別</label>
                <div class="col-9">
                  <select v-model="formData.categoryId" class="form-select" required>
                    <option value="">請選擇類別...</option>
                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                  </select>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label small fw-bold">產品圖片</label>
                <div v-if="preview" class="mb-2 text-center border rounded-3 overflow-hidden bg-light" style="height: 150px">
                  <img :src="preview" alt="預覽" class="h-100 object-fit-contain" />
                </div>
                <div class="d-flex flex-column gap-3">
                  <div class="w-100">
                    <label class="form-label small fw-bold text-muted mb-1">
                      <i class="bi bi-camera-fill me-1"></i>拍照
                    </label>
                    <input type="file" class="form-control" accept="image/*" capture="environment" @change="handleImageChange" />
                  </div>
                  <div class="w-100">
                    <label class="form-label small fw-bold text-muted mb-1">
                      <i class="bi bi-image-fill me-1"></i>從相簿選擇
                    </label>
                    <input type="file" class="form-control" accept="image/*" @change="handleImageChange" />
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer p-4 pt-0 border-top-0">
            <button
              type="submit"
              form="productForm"
              class="btn btn-primary w-100 rounded-pill"
              :disabled="isSubmitting"
            >
              <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
              {{ isSubmitting ? '處理中...' : '儲存' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
