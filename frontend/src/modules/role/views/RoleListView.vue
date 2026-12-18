<script setup>
import { ref, onMounted } from "vue";

import {
  getRoles,
  createRole,
  updateRole,
  deleteRole,
} from "../services/role.api";
import { errorMessage } from "../../../services/api.js";

import AppStateBox from "../../../components/common/AppStateBox.vue";
import RoleTable from "../components/RoleTable.vue";
import RoleFormModal from "../components/RoleFormModal.vue";

const roles = ref([]);
const loading = ref(false);
const error = ref("");
const actionError = ref("");

const isModalOpen = ref(false);
const editingRole = ref(null);
const submitting = ref(false);
const submitError = ref("");
const deletingId = ref("");

async function fetchRoles() {
  loading.value = true;
  error.value = "";

  try {
    const result = await getRoles();
    roles.value = result.data || [];
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    loading.value = false;
  }
}

function openCreateModal() {
  editingRole.value = null;
  submitError.value = "";
  actionError.value = "";
  isModalOpen.value = true;
}

function openEditModal(targetRole) {
  editingRole.value = targetRole;
  submitError.value = "";
  actionError.value = "";
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  editingRole.value = null;
  submitError.value = "";
}

async function handleSubmitRole(payload) {
  submitting.value = true;
  submitError.value = "";

  try {
    if (editingRole.value) {
      await updateRole(editingRole.value.id, payload);
    } else {
      await createRole(payload);
    }

    closeModal();
    await fetchRoles();
  } catch (err) {
    submitError.value = errorMessage(err);
  } finally {
    submitting.value = false;
  }
}

async function handleDeleteRole(targetRole) {
  const confirmDelete = window.confirm(
    `Bạn có chắc chắn muốn xóa vai trò "${targetRole.name}"?`,
  );

  if (!confirmDelete) return;

  deletingId.value = targetRole.id;
  actionError.value = "";

  try {
    await deleteRole(targetRole.id);
    await fetchRoles();
  } catch (err) {
    actionError.value = errorMessage(err);
  } finally {
    deletingId.value = "";
  }
}

onMounted(() => {
  fetchRoles();
});
</script>

<template>
  <section class="role-page">
    <div class="page-header">
      <h1>Quản lý vai trò</h1>

      <div class="header-actions">
        <button
          type="button"
          class="refresh-button"
          :disabled="loading"
          @click="fetchRoles"
        >
          {{ loading ? "Đang tải..." : "Làm mới" }}
        </button>

        <button type="button" class="create-button" @click="openCreateModal">
          Thêm vai trò
        </button>
      </div>
    </div>

    <p v-if="actionError" class="action-error" role="alert">
      {{ actionError }}
    </p>

    <AppStateBox
      v-if="loading"
      type="loading"
      title="Đang tải danh sách vai trò..."
      message="Vui lòng chờ trong giây lát."
    />

    <AppStateBox
      v-else-if="error"
      type="error"
      title="Không thể tải danh sách vai trò"
      :message="error"
      action-text="Thử lại"
      @action="fetchRoles"
    />

    <AppStateBox
      v-else-if="roles.length === 0"
      type="empty"
      title="Chưa có vai trò nào"
      message="Nhấn nút 'Thêm vai trò' để tạo vai trò mới."
      action-text="Thêm vai trò"
      @action="openCreateModal"
    />

    <RoleTable
      v-else
      :roles="roles"
      :deleting-id="deletingId"
      @edit="openEditModal"
      @delete="handleDeleteRole"
    />

    <RoleFormModal
      :open="isModalOpen"
      :role="editingRole"
      :submitting="submitting"
      :submit-error="submitError"
      @close="closeModal"
      @submit="handleSubmitRole"
    />
  </section>
</template>

<style scoped>
.role-page {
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
