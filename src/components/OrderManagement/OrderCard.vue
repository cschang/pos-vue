<script setup>
import { computed } from 'vue';
import { STATUS_CONFIG } from '../../constants/orderStatus';

const props = defineProps({
  order: { type: Object, required: true },
});
const emit = defineEmits(['statusChange', 'showQR']);

const formattedTime = computed(() =>
  new Date(props.order.created_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
);
const currentStatus = computed(() => STATUS_CONFIG[props.order.status]);
const isPending = computed(() => props.order.status === 'pending');
const discount = computed(() => props.order.discount ?? 0);
const total_price = computed(() => props.order.total_price - discount.value);

const mainItems = computed(() => props.order.items.filter((i) => !i.is_side_dish));
const standaloneItems = computed(() =>
  props.order.items.filter((i) => i.is_side_dish && i.attached_to == null)
);
const getSideItems = (itemId) =>
  props.order.items.filter((s) => s.attached_to === itemId);
</script>

<template>
  <div class="col">
    <div
      class="card h-100 shadow-sm border-0 rounded-4 overflow-hidden"
      :class="{ 'ring-active': isPending }"
    >
      <!-- Header -->
      <div
        class="card-header py-3 d-flex justify-content-between align-items-center border-0"
        :class="isPending ? 'bg-danger text-white' : 'bg-white'"
      >
        <div class="d-flex align-items-center">
          <span class="fw-bold h4 mb-0">#{{ order.order_sn }}</span>
          <span
            class="ms-2 badge rounded-pill"
            :class="isPending ? 'bg-white text-danger' : 'bg-dark'"
          >
            {{ order.dining_type === 'dine_in' ? '內用' : '外帶' }}
            {{ order.dining_number }}
          </span>
          <span v-if="discount > 0" class="ms-2 badge rounded-pill bg-success">
            <i class="bi bi-tag-fill me-1"></i>已折扣
          </span>
        </div>
        <span
          class="badge shadow-sm"
          :class="isPending ? 'bg-light text-danger' : `bg-${currentStatus.color}`"
        >
          {{ currentStatus.label }}
        </span>
      </div>

      <div class="card-body">
        <div class="d-flex justify-content-between mb-3 border-bottom pb-2">
          <span class="text-muted small">
            <i class="bi bi-clock me-1"></i> {{ formattedTime }}
          </span>
          <span class="text-muted small">
            <i class="bi bi-person-fill me-1"></i>{{ order.created_by }}
          </span>
          <span class="fw-bold text-danger">${{ total_price }}</span>
        </div>

        <div class="mb-3">
          <ul class="list-group list-group-flush">
            <!-- 主要餐點 -->
            <li
              v-for="item in mainItems"
              :key="item.id"
              class="list-group-item px-0 border-0 py-1 bg-transparent"
            >
              <div class="d-flex justify-content-between align-items-center">
                <span class="fw-bold text-dark">
                  <i class="bi bi-record-fill text-danger me-2 small"></i>
                  {{ item.product_name }}
                  <span class="badge bg-light text-dark ms-2">x {{ item.quantity }}</span>
                </span>
                <span class="text-muted small">{{ item.spicy }}</span>
              </div>
              <div
                v-for="side in getSideItems(item.id)"
                :key="side.id"
                class="ms-4 small text-secondary py-1"
              >
                <i class="bi bi-arrow-return-right me-2 opacity-50"></i>
                {{ side.product_name }} x {{ side.quantity }}
              </div>
            </li>
            <!-- 獨立附餐 -->
            <li
              v-for="item in standaloneItems"
              :key="`standalone-${item.id}`"
              class="list-group-item px-0 border-0 py-1 bg-transparent"
            >
              <div class="d-flex justify-content-between align-items-center">
                <span class="fw-bold text-dark">
                  <i class="bi bi-record-fill text-danger me-2 small"></i>
                  {{ item.product_name }}
                  <span class="badge bg-light text-dark ms-2">x {{ item.quantity }}</span>
                </span>
                <span class="text-muted small">{{ item.spicy }}</span>
              </div>
            </li>
          </ul>
        </div>

        <div
          v-if="order.notes"
          class="bg-light p-2 rounded-3 small text-muted border-start border-3 border-warning"
        >
          <i class="bi bi-chat-dots me-2"></i>{{ order.notes }}
        </div>
      </div>

      <div class="card-footer bg-white border-top-0 p-3">
        <div class="row g-2">
          <div class="col-12">
            <button
              v-if="currentStatus.next"
              :class="`btn btn-${currentStatus.color} w-100 fw-bold py-2 shadow-sm rounded-3`"
              @click="emit('statusChange', order, currentStatus.next, currentStatus.btnText)"
            >
              {{ currentStatus.btnText }}
            </button>
          </div>
          <div class="col-8">
            <button
              class="btn btn-outline-dark w-100 btn-sm py-2 rounded-3"
              :disabled="!order.session_token"
              @click="emit('showQR', order)"
            >
              <i class="bi bi-qr-code-scan me-2"></i>加點條碼
            </button>
          </div>
          <div class="col-4">
            <button
              class="btn btn-link text-decoration-none text-muted w-100 btn-sm"
              @click="emit('statusChange', order, 'cancelled', '取消')"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
