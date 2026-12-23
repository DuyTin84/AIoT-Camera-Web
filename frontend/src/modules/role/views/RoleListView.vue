<script setup>
import { ref, computed, onMounted } from "vue";
import { App as AntdApp } from "ant-design-vue";
import { ReloadOutlined, PlusOutlined } from "@ant-design/icons-vue";

import {
  getRoles,
  createRole,
  updateRole,
  deleteRole,
} from "../services/role.api.js";
import { getPermissions } from "../../permission/services/permission.api.js";
import { errorMessage } from "../../../services/api.js";

import AppStateBox from "../../../components/common/AppStateBox.vue";
import RoleTable from "../components/RoleTable.vue";
import RoleFormModal from "../components/RoleFormModal.vue";

import { useAuth } from "../../auth/composables/useAuth.js";
import { PERMISSIONS } from "../../../constants/rbac.constants.js";

const { hasPermission, refreshUser } = useAuth();

const canCreate = computed(() => hasPermission(PERMISSIONS.ROLE_CREATE));
const canUpdate = computed(() => hasPermission(PERMISSIONS.ROLE_UPDATE));
const canDelete = computed(() => hasPermission(PERMISSIONS.ROLE_DELETE));

const { message, modal } = AntdApp.useApp();

const roles = ref([]);
const permissions = ref([]);
const loading = ref(true);
const loadingPermissions = ref(false);
const hasLoaded = ref(false);
const error = ref("");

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
    hasLoaded.value = true;
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    loading.value = false;
  }
}

async function fetchPermissionOptions() {
  if (!hasPermission(PERMISSIONS.PERMISSION_READ)) return;

  loadingPermissions.value = true;
  try {
    const result = await getPermissions();
    permissions.value = result.data || [];
  } catch (err) {
    message.error(errorMessage(err));
  } finally {
    loadingPermissions.value = false;
  }
}

function openCreateModal() {
  editingRole.value = null;
  submitError.value = "";
  isModalOpen.value = true;
  fetchPermissionOptions();
}

function openEditModal(targetRole) {
  editingRole.value = targetRole;
  submitError.value = "";
  isModalOpen.value = true;
  fetchPermissionOptions();
}

function closeModal() {
  isModalOpen.value = false;
  editingRole.value = null;
  submitError.value = "";
}

async function handleSubmitRole(payload) {
  submitting.value = true;
  submitError.value = "";
  const isEdit = Boolean(editingRole.value);

  try {
    if (isEdit) {
      await updateRole(editingRole.value.id, payload);
    } else {
      await createRole(payload);
    }

    closeModal();
    message.success(
      isEdit ? "Cập nhật vai trò thành công" : "Thêm vai trò thành công",
    );

    if (isEdit) {
      await refreshUser(); // Refresh user sau khi cập nhật vai trò để cập nhật quyền của người dùng hiện tại
    }
    if (hasPermission(PERMISSIONS.ROLE_READ)) {
      await fetchRoles(); // Refresh danh sách vai trò sau khi thêm hoặc cập nhật vai trò
    }
  } catch (err) {
    submitError.value = errorMessage(err);
  } finally {
    submitting.value = false;
  }
}

function handleDeleteRole(targetRole) {
  modal.confirm({
    title: "Xác nhận xóa vai trò",
    content: `Bạn có chắc chắn muốn xóa vai trò "${targetRole.name}" không?`,
    okText: "Xóa",
    okType: "danger",
    cancelText: "Hủy",
    async onOk() {
      deletingId.value = targetRole.id;
      try {
        await deleteRole(targetRole.id);
        message.success("Xóa vai trò thành công");
        await fetchRoles();
      } catch (err) {
        message.error(errorMessage(err));
      } finally {
        deletingId.value = "";
      }
    },
  });
}

onMounted(() => {
  fetchRoles();
});
</script>

<template>
  <section class="role-page">
    <div class="page-header">
      <h1>Quản lý vai trò</h1>

      <a-space wrap>
        <a-button :loading="loading" @click="fetchRoles">
          <template #icon><ReloadOutlined /></template>
          Làm mới
        </a-button>

        <a-button v-if="canCreate" type="primary" @click="openCreateModal">
          <template #icon><PlusOutlined /></template>
          Thêm vai trò
        </a-button>
      </a-space>
    </div>

    <AppStateBox
      v-if="loading && !hasLoaded"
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
      :message="
        canCreate
          ? `Nhấn nút 'Thêm vai trò' để tạo vai trò mới.`
          : `Không có vai trò nào để hiển thị.`
      "
      :action-text="canCreate ? 'Thêm vai trò' : ''"
      @action="openCreateModal"
    />

    <RoleTable
      v-else
      :roles="roles"
      :deleting-id="deletingId"
      :loading="loading"
      :can-update="canUpdate"
      :can-delete="canDelete"
      @edit="openEditModal"
      @delete="handleDeleteRole"
    />

    <RoleFormModal
      :open="isModalOpen"
      :role="editingRole"
      :permissions="permissions"
      :loading-permissions="loadingPermissions"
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
  gap: 16px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
