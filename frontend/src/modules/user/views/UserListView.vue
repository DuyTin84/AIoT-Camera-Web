<script setup>
import { ref, computed, onMounted } from "vue";

import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../services/user.api.js";
import { errorMessage } from "../../../services/api.js";
import { useAuth } from "../../auth/composables/useAuth.js";

import AppStateBox from "../../../components/common/AppStateBox.vue";
import UserTable from "../components/UserTable.vue";
import UserFormModal from "../components/UserFormModal.vue";

const { user: currentUser } = useAuth();

const users = ref([]);
const loading = ref(false);
const error = ref("");
const actionError = ref("");

const isModalOpen = ref(false);
const editingUser = ref(null);
const submitting = ref(false);
const submitError = ref("");
const deletingId = ref("");

const currentUserId = computed(() => currentUser.value?.id || "");
const isEditingSelf = computed(() =>
  Boolean(editingUser.value && editingUser.value.id === currentUserId.value),
);

async function fetchUsers() {
  loading.value = true;
  error.value = "";

  try {
    const result = await getUsers();
    users.value = result.data || [];
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    loading.value = false;
  }
}

function openCreateModal() {
  editingUser.value = null;
  submitError.value = "";
  actionError.value = "";
  isModalOpen.value = true;
}

function openEditModal(targetUser) {
  editingUser.value = targetUser;
  submitError.value = "";
  actionError.value = "";
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  editingUser.value = null;
  submitError.value = "";
}

async function handleSubmitUser(payload) {
  submitting.value = true;
  submitError.value = "";

  try {
    if (editingUser.value) {
      await updateUser(editingUser.value.id, payload);
    } else {
      await createUser(payload);
    }
    closeModal();
    await fetchUsers();
  } catch (err) {
    submitError.value = errorMessage(err);
  } finally {
    submitting.value = false;
  }
}

async function handleDeleteUser(targetUser) {
  const confirmed = window.confirm(
    `Bạn có chắc chắn muốn xóa tài khoản "${targetUser.username}" không?`,
  );

  if (!confirmed) return;

  deletingId.value = targetUser.id;
  actionError.value = "";

  try {
    await deleteUser(targetUser.id);
    await fetchUsers();
  } catch (err) {
    actionError.value = errorMessage(err);
  } finally {
    deletingId.value = "";
  }
}

onMounted(() => {
  fetchUsers();
});
</script>

<template>
  <section class="user-page">
    <div class="page-header">
      <h1>Quản lý người dùng</h1>

      <div class="header-actions">
        <button
          type="button"
          class="refresh-button"
          :disabled="loading"
          @click="fetchUsers"
        >
          {{ loading ? "Đang tải..." : "Làm mới" }}
        </button>

        <button type="button" class="create-button" @click="openCreateModal">
          Thêm người dùng
        </button>
      </div>
    </div>

    <p v-if="actionError" class="action-error" role="alert">
      {{ actionError }}
    </p>

    <AppStateBox
      v-if="loading"
      type="loading"
      title="Đang tải danh sách người dùng..."
      message="Vui lòng chờ trong giây lát."
    />

    <AppStateBox
      v-else-if="error"
      type="error"
      title="Không thể tải danh sách người dùng"
      :message="error"
      action-text="Thử lại"
      @action="fetchUsers"
    />

    <AppStateBox
      v-else-if="users.length === 0"
      type="empty"
      title="Chưa có người dùng nào"
      message="Nhấn nút 'Thêm người dùng' để tạo tài khoản mới."
      action-text="Thêm người dùng"
      @action="openCreateModal"
    />

    <UserTable
      v-else
      :users="users"
      :current-user-id="currentUserId"
      :deleting-id="deletingId"
      @edit="openEditModal"
      @delete="handleDeleteUser"
    />

    <UserFormModal
      :open="isModalOpen"
      :user="editingUser"
      :is-self="isEditingSelf"
      :submitting="submitting"
      :submit-error="submitError"
      @close="closeModal"
      @submit="handleSubmitUser"
    />
  </section>
</template>

<style scoped>
.user-page {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.refresh-button,
.create-button {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.refresh-button {
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
}

.refresh-button:hover:not(:disabled) {
  background: #f1f5f9;
}

.refresh-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.create-button {
  border: none;
  background: #2563eb;
  color: white;
}

.create-button:hover {
  background: #1d4ed8;
}

.action-error {
  margin: 0;
  padding: 12px 14px;
  border-radius: 6px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 14px;
}
</style>
