<script setup>
import { ref, computed, onMounted } from "vue";
import { App as AntdApp } from "ant-design-vue";
import { ReloadOutlined, PlusOutlined } from "@ant-design/icons-vue";

import {
  getPermissions,
  createPermission,
  updatePermission,
  deletePermission,
} from "../services/permission.api.js";
import { errorMessage } from "../../../services/api.js";
import { useAuth } from "../../auth/composables/useAuth.js";
import { PERMISSIONS } from "../../../constants/rbac.constants.js";

import AppStateBox from "../../../components/common/AppStateBox.vue";
import PermissionTable from "../components/PermissionTable.vue";
import PermissionFormModal from "../components/PermissionFormModal.vue";

const { hasPermission } = useAuth();

const canCreate = computed(() => hasPermission(PERMISSIONS.PERMISSION_CREATE));
const canUpdate = computed(() => hasPermission(PERMISSIONS.PERMISSION_UPDATE));
const canDelete = computed(() => hasPermission(PERMISSIONS.PERMISSION_DELETE));

const { message, modal } = AntdApp.useApp();

const permissions = ref([]);
const loading = ref(true);
const hasLoaded = ref(false);
const error = ref("");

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
    hasLoaded.value = true;
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    loading.value = false;
  }
}

function openCreateModal() {
  editingPermission.value = null;
  submitError.value = "";
  isModalOpen.value = true;
}

function openEditModal(targetPermission) {
  editingPermission.value = targetPermission;
  submitError.value = "";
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
  const isEdit = Boolean(editingPermission.value);

  try {
    if (isEdit) {
      await updatePermission(editingPermission.value.id, payload);
    } else {
      await createPermission(payload);
    }

    closeModal();
    message.success(
      isEdit ? "Cập nhật quyền thành công" : "Thêm quyền thành công",
    );
    await fetchPermissions();
  } catch (err) {
    submitError.value = errorMessage(err);
  } finally {
    submitting.value = false;
  }
}

function handleDeletePermission(targetPermission) {
  modal.confirm({
    title: "Xác nhận xóa quyền",
    content: `Bạn có chắc chắn muốn xóa quyền "${targetPermission.name}" không?`,
    okText: "Xóa",
    okType: "danger",
    cancelText: "Hủy",
    async onOk() {
      deletingId.value = targetPermission.id;
      try {
        await deletePermission(targetPermission.id);
        message.success("Xóa quyền thành công");
        await fetchPermissions();
      } catch (err) {
        message.error(errorMessage(err));
      } finally {
        deletingId.value = "";
      }
    },
  });
}

onMounted(() => {
  fetchPermissions();
});
</script>

<template>
  <section class="permission-page">
    <div class="page-header">
      <h1>Quản lý quyền</h1>

      <a-space wrap>
        <a-button :loading="loading" @click="fetchPermissions">
          <template #icon><ReloadOutlined /></template>
          Làm mới
        </a-button>

        <a-button v-if="canCreate" type="primary" @click="openCreateModal">
          <template #icon><PlusOutlined /></template>
          Thêm quyền
        </a-button>
      </a-space>
    </div>

    <AppStateBox
      v-if="loading && !hasLoaded"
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
      :message="
        canCreate
          ? 'Nhấn nút \'Thêm quyền\' để tạo quyền mới.'
          : 'Không có quyền nào để hiển thị.'
      "
      :action-text="canCreate ? 'Thêm quyền' : ''"
      @action="openCreateModal"
    />

    <PermissionTable
      v-else
      :permissions="permissions"
      :deleting-id="deletingId"
      :loading="loading"
      :can-update="canUpdate"
      :can-delete="canDelete"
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
