<script setup>
import { ref, computed, watch } from 'vue';
import { useMainStore } from '../stores/useStore';

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  product: { type: Object, default: null },
});
const emit = defineEmits(['close']);

const store = useMainStore();
const spicyList = computed(() => store.spicyList);
const cart = computed(() => store.cart);

const quantity = ref(1);
const spicy = ref('');
const selectedMainDishId = ref(null);

const isSideDish = computed(() => props.product?.category?.is_side_dish);
const availableMainDishes = computed(() => cart.value.filter((item) => !item.isSideDish));

watch(
  () => [props.isOpen],
  ([isOpen]) => {
    if (isOpen) {
      quantity.value = 1;
      selectedMainDishId.value = null;
    }
  }
);
watch(
  () => spicyList.value,
  (list) => {
    if (list.length > 0 && !spicy.value) {
      spicy.value = list[0].value;
    }
  },
  { immediate: true }
);

const handleConfirm = () => {
  const orderDetail = {
    product_id: props.product.id,
    name: props.product.name,
    price: props.product.price,
    quantity: parseInt(quantity.value),
    total: props.product.price * quantity.value,
    isSideDish: isSideDish.value,
    attachedTo: isSideDish.value ? selectedMainDishId.value : null,
    spicy: isSideDish.value ? '' : spicy.value,
  };
  store.addToCart(orderDetail);
  emit('close');
};
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen && product"
      class="modal show d-block"
      style="background-color: rgba(0,0,0,0.6); z-index: 1055"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
          <!-- 商品大圖 -->
          <div v-if="product.image_url" class="position-relative" style="height: 200px">
            <img :src="product.image_url" :alt="product.name" class="w-100 h-100" style="object-fit: cover" />
            <button
              type="button"
              class="btn-close bg-white p-2 rounded-circle shadow-lg position-absolute top-0 end-0 m-2 border border-secondary"
              @click="emit('close')"
              style="z-index: 10; opacity: 1"
            ></button>
          </div>

          <!-- 標題 -->
          <div :class="`modal-header border-0 px-4 py-3 ${isSideDish ? 'bg-info text-dark' : 'bg-primary text-white'}`">
            <h5 class="modal-title fw-bold">
              {{ isSideDish ? '🥗 副餐加點' : '🍔 餐點規格' }}：{{ product.name }}
            </h5>
            <button v-if="!product.image_url" type="button" :class="`btn-close ${!isSideDish ? 'btn-close-white' : ''}`" @click="emit('close')"></button>
          </div>

          <div class="modal-body p-4">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <span class="text-muted small">單價：${{ product.price }}</span>
              <span class="badge bg-light text-dark border">{{ isSideDish ? '副餐' : '主餐' }}</span>
            </div>

            <!-- 數量 -->
            <div class="mb-4">
              <label class="form-label small fw-bold text-secondary">數量</label>
              <div class="d-flex align-items-center justify-content-center gap-4 bg-light p-2 rounded-3">
                <button class="btn btn-white shadow-sm rounded-circle fw-bold" @click="quantity = Math.max(1, quantity - 1)">
                  <i class="bi bi-dash"></i>
                </button>
                <span class="h2 m-0 fw-bold px-3">{{ quantity }}</span>
                <button class="btn btn-white shadow-sm rounded-circle fw-bold" @click="quantity++">
                  <i class="bi bi-plus"></i>
                </button>
              </div>
            </div>

            <!-- 副餐：選擇主餐 -->
            <div v-if="isSideDish" class="mt-4">
              <label class="form-label small fw-bold text-primary mb-3">請選擇要加入的主餐項目：</label>
              <div class="list-group shadow-sm">
                <template v-if="availableMainDishes.length > 0">
                  <label
                    v-for="mainItem in availableMainDishes"
                    :key="mainItem.cartId"
                    :class="`list-group-item d-flex align-items-center gap-3 py-3 ${selectedMainDishId === mainItem.cartId ? 'bg-primary-subtle' : ''}`"
                    style="cursor: pointer"
                  >
                    <input
                      class="form-check-input"
                      type="radio"
                      name="mainDishGroup"
                      :checked="selectedMainDishId === mainItem.cartId"
                      @change="selectedMainDishId = mainItem.cartId"
                    />
                    <div class="flex-grow-1">
                      <span class="fw-bold">{{ mainItem.name }}</span>
                      <span class="text-muted small ms-2">x{{ mainItem.quantity }}份</span>
                      <span v-if="mainItem.spicy" class="badge bg-secondary ms-2">{{ mainItem.spicy }}</span>
                    </div>
                  </label>
                </template>
                <div v-else class="list-group-item text-center py-4 text-muted small">
                  <i class="bi bi-exclamation-circle d-block mb-2 fs-4"></i>
                  目前購物車內沒有主餐，此項目將設為單點
                </div>
                <label class="list-group-item d-flex align-items-center gap-3 py-3 bg-light">
                  <input
                    class="form-check-input"
                    type="radio"
                    name="mainDishGroup"
                    :checked="selectedMainDishId === 'standalone' || (availableMainDishes.length === 0 && selectedMainDishId === null)"
                    @change="selectedMainDishId = null"
                  />
                  <span class="text-secondary fw-bold">單獨出餐 (不掛載)</span>
                </label>
              </div>
            </div>

            <!-- 主餐：辣度選擇 -->
            <div v-if="!isSideDish" class="mb-3">
              <label class="form-label small fw-bold text-secondary">辣度選擇</label>
              <div class="row g-2">
                <div v-for="(s, i) in spicyList" :key="i" class="col-6">
                  <button
                    :class="`btn w-100 py-2 ${spicy === s.value ? 'btn-primary shadow' : 'btn-outline-light text-dark border'}`"
                    @click="spicy = s.value"
                  >
                    {{ s.value }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer border-0 p-4 pt-0">
            <button
              :class="`btn btn-lg w-100 py-3 fw-bold shadow ${isSideDish ? 'btn-info' : 'btn-primary'}`"
              @click="handleConfirm"
            >
              確認加入 — ${{ product.price * quantity }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
