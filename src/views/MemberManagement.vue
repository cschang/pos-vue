<script setup>
import { ref, computed, onMounted } from 'vue';
import { useMainStore } from '../stores/useStore';
import { ElMessage } from 'element-plus';
import LoadingOverlay from '../components/LoadingOverlay.vue';

const store = useMainStore();
const members = computed(() => store.members ?? []);
const loading = computed(() => store.isLoading);

const activeTab = ref('STAFF');
const showModal = ref(false);
const isSubmitting = ref(false);
const error = ref('');
const isEditing = ref(false);
const editId = ref(null);

const initialFormState = {
  username: '', first_name: '', last_name: '', email: '', phone: '',
  password: '', role: 'STAFF', gender: 'M', birthday: '', is_active: true, is_staff: false,
};
const formData = ref({ ...initialFormState });

onMounted(() => store.fetchMembers());

const filteredMembers = computed(() => members.value.filter((m) => m.role === activeTab.value));

const handleOpenAddModal = () => {
  isEditing.value = false;
  editId.value = null;
  formData.value = { ...initialFormState, role: activeTab.value, is_staff: activeTab.value === 'STAFF' };
  error.value = '';
  showModal.value = true;
};

const handleOpenEditModal = (member) => {
  isEditing.value = true;
  editId.value = member.id;
  formData.value = {
    username: member.username, first_name: member.first_name || '',
    last_name: member.last_name || '', email: member.email || '',
    phone: member.phone || '', password: '', role: member.role,
    gender: member.gender || 'M', birthday: member.birthday || '',
    is_active: member.is_active, is_staff: member.is_staff,
  };
  error.value = '';
  showModal.value = true;
};

const handleSubmit = async () => {
  error.value = '';
  if (formData.value.username.length < 3 || formData.value.username.length > 20) {
    error.value = '帳號名稱長度需在 3 到 20 個字之間';
    return;
  }
  if (!isEditing.value && formData.value.role === 'STAFF' && formData.value.password.length < 8) {
    error.value = '店員密碼長度至少需要 8 碼';
    return;
  }
  if (isEditing.value && formData.value.password && formData.value.password.length < 8) {
    error.value = '密碼長度至少需要 8 碼';
    return;
  }

  isSubmitting.value = true;
  const payload = { ...formData.value };
  if (!payload.birthday) delete payload.birthday;
  if (isEditing.value && !payload.password) delete payload.password;

  let result;
  if (isEditing.value) {
    result = await store.updateMember(editId.value, payload);
  } else {
    result = await store.addMember(payload);
  }

  if (result.success) {
    ElMessage.success(isEditing.value ? '更新成功' : '新增成功');
    showModal.value = false;
    store.fetchMembers();
  } else {
    error.value = result.message || (isEditing.value ? '更新失敗' : '新增失敗');
  }
  isSubmitting.value = false;
};

const handleDeleteMember = (member) => {
  if (window.confirm(`確定刪除 ${member.username}？`)) {
    store.deleteMember(member.id);
    ElMessage.success('已刪除');
  }
};
</script>

<template>
  <div class="container-fluid py-4">
    <LoadingOverlay :show="isSubmitting" message="處理中..." />

    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="h4 mb-1 fw-bold">人員管理</h2>
        <p class="text-muted small mb-0">管理您的店舖成員與客戶名單</p>
      </div>
      <button class="btn btn-primary d-flex align-items-center gap-2 shadow-sm" @click="handleOpenAddModal">
        <i class="bi bi-person-plus-fill"></i>
        新增{{ activeTab === 'STAFF' ? '店員' : '客戶' }}
      </button>
    </div>

    <ul class="nav nav-pills mb-4 bg-light p-1 rounded-3 d-inline-flex">
      <li class="nav-item">
        <button
          :class="`nav-link rounded-3 px-4 ${activeTab === 'STAFF' ? 'active shadow-sm' : 'text-secondary'}`"
          @click="activeTab = 'STAFF'"
        >店員列表</button>
      </li>
      <li class="nav-item">
        <button
          :class="`nav-link rounded-3 px-4 ${activeTab === 'CUSTOMER' ? 'active shadow-sm' : 'text-secondary'}`"
          @click="activeTab = 'CUSTOMER'"
        >客戶名單</button>
      </li>
    </ul>

    <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-light text-muted small text-uppercase">
            <tr>
              <th class="px-4 py-3">ID</th>
              <th class="px-4 py-3">姓名</th>
              <th class="px-4 py-3">帳號</th>
              <th class="px-4 py-3">電話</th>
              <th class="px-4 py-3">狀態</th>
              <th class="px-4 py-3">加入時間</th>
              <th class="px-4 py-3 text-end">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="text-center py-5 text-muted">載入中...</td>
            </tr>
            <tr v-else-if="filteredMembers.length === 0">
              <td colspan="7" class="text-center py-5 text-muted">
                目前沒有{{ activeTab === 'STAFF' ? '店員' : '客戶' }}資料
              </td>
            </tr>
            <tr v-else v-for="member in filteredMembers" :key="member.id">
              <td class="px-4 py-3 text-muted small">#{{ member.id }}</td>
              <td class="px-4 py-3 fw-medium text-dark">
                {{ member.last_name }}{{ member.first_name }}
                <span class="text-muted small ms-1">
                  ({{ member.gender === 'M' ? '男' : member.gender === 'F' ? '女' : '其他' }})
                </span>
              </td>
              <td class="px-4 py-3 text-muted">{{ member.username }}</td>
              <td class="px-4 py-3 text-muted">{{ member.phone || '---' }}</td>
              <td class="px-4 py-3">
                <span
                  v-if="member.is_active"
                  class="badge bg-success-subtle text-success border border-success-subtle rounded-pill"
                ><i class="bi bi-check-circle me-1"></i>啟用</span>
                <span
                  v-else
                  class="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill"
                ><i class="bi bi-x-circle me-1"></i>停用</span>
                <span
                  v-if="member.is_staff"
                  class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill ms-1"
                >員工</span>
              </td>
              <td class="px-4 py-3 text-muted small">{{ new Date(member.date_joined).toLocaleDateString() }}</td>
              <td class="px-4 py-3 text-end">
                <button class="btn btn-link text-primary p-0 border-0 me-3" @click="handleOpenEditModal(member)">
                  <i class="bi bi-pencil-fill"></i>
                </button>
                <button class="btn btn-link text-danger p-0 border-0" @click="handleDeleteMember(member)">
                  <i class="bi bi-trash3-fill"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 新增/編輯 Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="modal fade show d-block" tabindex="-1" style="background:rgba(0,0,0,0.5);z-index:1050">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-0 pb-0">
              <h5 class="modal-title fw-bold">
                {{ isEditing ? '編輯' : '建立新' }}{{ formData.role === 'STAFF' ? '店員' : '客戶' }}
              </h5>
              <button type="button" class="btn-close" @click="showModal = false"></button>
            </div>
            <form @submit.prevent="handleSubmit">
              <div class="modal-body py-4">
                <div v-if="error" class="alert alert-danger d-flex align-items-center small py-2">{{ error }}</div>
                <div class="row g-3">
                  <div class="col-12"><h6 class="fw-bold text-muted border-bottom pb-2">基本資料</h6></div>
                  <div class="col-md-6">
                    <label class="form-label small fw-bold">姓氏 (Last Name)</label>
                    <input type="text" class="form-control" v-model="formData.last_name" required />
                  </div>
                  <div class="col-md-6">
                    <label class="form-label small fw-bold">名字 (First Name)</label>
                    <input type="text" class="form-control" v-model="formData.first_name" required />
                  </div>
                  <div class="col-md-6">
                    <label class="form-label small fw-bold">性別</label>
                    <select class="form-select" v-model="formData.gender">
                      <option value="M">男</option><option value="F">女</option><option value="O">其他</option>
                    </select>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label small fw-bold">生日</label>
                    <input type="date" class="form-control" v-model="formData.birthday" />
                  </div>

                  <div class="col-12 mt-4"><h6 class="fw-bold text-muted border-bottom pb-2">帳號與聯絡資訊</h6></div>
                  <div class="col-md-6">
                    <label class="form-label small fw-bold">帳號名稱 (Username)</label>
                    <input type="text" class="form-control" required minlength="3" maxlength="20" v-model="formData.username" />
                  </div>
                  <div class="col-md-6">
                    <label class="form-label small fw-bold">電話 (Phone)</label>
                    <input type="tel" class="form-control" v-model="formData.phone" />
                  </div>
                  <div class="col-md-12">
                    <label class="form-label small fw-bold">電子信箱 (Email)</label>
                    <input type="email" class="form-control" v-model="formData.email" />
                  </div>
                  <div class="col-md-12">
                    <label class="form-label small fw-bold d-flex justify-content-between">
                      登入密碼
                      <span class="text-muted fw-normal">{{ isEditing ? '(若不修改請留空)' : '(至少 8 碼)' }}</span>
                    </label>
                    <div class="input-group">
                      <span class="input-group-text bg-white"><i class="bi bi-lock-fill"></i></span>
                      <input
                        type="password"
                        class="form-control border-start-0"
                        :required="!isEditing && formData.role === 'STAFF'"
                        minlength="8"
                        :placeholder="isEditing ? '若不修改請留空' : '設定登入密碼'"
                        v-model="formData.password"
                      />
                    </div>
                  </div>

                  <div class="col-12 mt-4"><h6 class="fw-bold text-muted border-bottom pb-2">權限設定</h6></div>
                  <div class="col-md-6">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="isActiveSwitch" v-model="formData.is_active" />
                      <label class="form-check-label" for="isActiveSwitch">啟用帳號 (Is Active)</label>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="isStaffSwitch" v-model="formData.is_staff" />
                      <label class="form-check-label" for="isStaffSwitch">員工權限 (Is Staff)</label>
                    </div>
                  </div>
                </div>
              </div>
              <div class="modal-footer border-0 pt-0">
                <button type="button" class="btn btn-light px-4" @click="showModal = false">取消</button>
                <button type="submit" class="btn btn-primary px-4 shadow-sm" :disabled="isSubmitting">
                  {{ isSubmitting ? '處理中...' : (isEditing ? '確認更新' : '確認新增') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
