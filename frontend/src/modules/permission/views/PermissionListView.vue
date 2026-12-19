<script setup>
import { ref, onMounted } from "vue";

import {
  getPermissions,
  createPermission,
  updatePermission,
  deletePermission,
} from "../services/permission.api.js";
import { errorMessage } from "../../../services/api.js";

import AppStateBox from "../../../components/common/AppStateBox.vue";
import PermissionTable from "../components/PermissionTable.vue";
import PermissionFormModal from "../components/PermissionFormModal.vue";

const permissions = ref([]);
const loading = ref(false);
const error = ref("");
const actionError = ref("");

const isModalOpen = ref(false);
const editingPermission = ref(null);
const submitting = ref(false);
const submitError = ref("");
const deletingId = ref("");

async function fetchPermissions() {
  loading.value = true;
  error.value = "";

  try {
    const result = await getPermissions();
    permissions.value = result.data || [];
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    loading.value = false;
  }
}

function openCreateModal() {
  editingPermission.value = null;
  submitError.value = "";
  actionError.value = "";
  isModalOpen.value = true;
}

function openEditModal(targetPermission) {
  editingPermission.value = targetPermission;
  submitError.value = "";
  actionError.value = "";
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  editingPermission.value = null;
  submitError.value = "";
}

async function handleSubmitPermission(payload) {
  submitting.value = true;
  submitError.value = "";

  try {
    if (editingPermission.value) {
      await updatePermission(editingPermission.value.id, payload);
    } else {
      await createPermission(payload);
    }
    await fetchPermissions();
    closeModal();
  } catch (err) {
    submitError.value = errorMessage(err);
  } finally {
    submitting.value = false;
  }
}

async function handleDeletePermission(targetPermission) {
  const confirmDelete = window.confirm(
    `Bạn có chắc chắn muốn xóa quyền "${targetPermission.name}"?`,
  );

  if (!confirmDelete) return;

  deletingId.value = targetPermission.id;
  actionError.value = "";

  try {
    await deletePermission(targetPermission.id);
    await fetchPermissions();
  } catch (err) {
    actionError.value = errorMessage(err);
  } finally {
    deletingId.value = "";
  }
}

onMounted(() => {
  fetchPermissions();
});
</script>

<template>
  <section class="permission-page">
    <div class="page-header">
      <h1>Quản lý quyền</h1>

      <div class="header-actions">
        <button
          type="button"
          class="refresh-button"
          :disabled="loading"
          @click="fetchPermissions"
        >
          {{ loading ? "Đang tải..." : "Tải lại" }}
        </button>

        <button
          type="button"
          class="create-button"
          :disabled="loading"
          @click="openCreateModal"
        >
          Thêm quyền
        </button>
      </div>
    </div>

    <p v-if="actionError" class="action-error" role="alert">
      {{ actionError }}
    </p>

    <AppStateBox
      v-if="loading"
      type="loading"
      title="Đang tải danh sách quyền..."
      message="Vui lòng chờ trong giây lát."
    />

    <AppStateBox
      v-else-if="error"
      type="error"
      title="Lỗi tải dữ liệu"
      :message="error"
      action-text="Thử lại"
      @action="fetchPermissions"
    />

    <AppStateBox
      v-else-if="permissions.length === 0"
      type="empty"
      title="Chưa có quyền nào"
      message="Nhấn nút 'Thêm quyền' để tạo quyền mới."
      action-text="Thêm quyền"
      @action="openCreateModal"
    />

    <PermissionTable
      v-else
      :permissions="permissions"
      :deleting-id="deletingId"
      @edit="openEditModal"
      @delete="handleDeletePermission"
    />

    <PermissionFormModal
      :open="isModalOpen"
      :permission="editingPermission"
      :submitting="submitting"
      :submit-error="submitError"
      @close="closeModal"
      @submit="handleSubmitPermission"
    />
  </section>
</template>

<style scoped>
.permission-page {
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
