<script setup>
import { ref, computed, onMounted } from "vue";
import { App as AntdApp } from "ant-design-vue";
import { ReloadOutlined, PlusOutlined } from "@ant-design/icons-vue";

import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../services/user.api.js";
import { getRoles } from "../../role/services/role.api.js";
import { getDevices } from "../../device/services/device.api.js";
import { errorMessage } from "../../../services/api.js";
import { useAuth } from "../../auth/composables/useAuth.js";

import AppStateBox from "../../../components/common/AppStateBox.vue";
import UserTable from "../components/UserTable.vue";
import UserFormModal from "../components/UserFormModal.vue";

const { message, modal } = AntdApp.useApp();
const { user: currentUser } = useAuth();

const users = ref([]);
const roles = ref([]);
const devices = ref([]);
const loading = ref(true);
const loadingOptions = ref(false);
const hasLoaded = ref(false);
const error = ref("");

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
    hasLoaded.value = true;
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    loading.value = false;
  }
}

async function fetchAssignmentOptions() {
  loadingOptions.value = true;
  try {
    const [rolesResult, devicesResult] = await Promise.all([
      getRoles(),
      getDevices(),
    ]);

    // console.log("Roles result:", rolesResult);
    // console.log("Devices result:", devicesResult);

    if (rolesResult.success) {
      roles.value = rolesResult.data || [];
    } else {
      message.error(
        `Không thể tải danh sách vai trò: ${errorMessage(rolesResult.reason)}`,
      );
    }

    if (devicesResult.success) {
      devices.value = devicesResult.data || [];
    } else {
      message.error(
        `Không thể tải danh sách camera: ${errorMessage(devicesResult.reason)}`,
      );
    }
  } finally {
    loadingOptions.value = false;
  }
}

function openCreateModal() {
  editingUser.value = null;
  submitError.value = "";
  isModalOpen.value = true;
  fetchAssignmentOptions();
}

function openEditModal(targetUser) {
  editingUser.value = targetUser;
  submitError.value = "";
  isModalOpen.value = true;
  fetchAssignmentOptions();
}

function closeModal() {
  isModalOpen.value = false;
  editingUser.value = null;
  submitError.value = "";
}

async function handleSubmitUser(payload) {
  submitting.value = true;
  submitError.value = "";
  const isEdit = Boolean(editingUser.value);

  try {
    if (isEdit) {
      await updateUser(editingUser.value.id, payload);
    } else {
      await createUser(payload);
    }

    closeModal();
    message.success(
      isEdit ? "Cập nhật người dùng thành công" : "Thêm người dùng thành công",
    );
    await fetchUsers();
  } catch (err) {
    submitError.value = errorMessage(err);
  } finally {
    submitting.value = false;
  }
}

function handleDeleteUser(targetUser) {
  modal.confirm({
    title: "Xác nhận xóa người dùng",
    content: `Bạn có chắc chắn muốn xóa tài khoản "${targetUser.username}" không?`,
    okText: "Xóa",
    okType: "danger",
    cancelText: "Hủy",
    async onOk() {
      deletingId.value = targetUser.id;
      try {
        await deleteUser(targetUser.id);
        message.success("Xóa người dùng thành công");
        await fetchUsers();
      } catch (err) {
        message.error(errorMessage(err));
      } finally {
        deletingId.value = "";
      }
    },
  });
}

onMounted(() => {
  fetchUsers();
});
</script>

<template>
  <section class="user-page">
    <div class="page-header">
      <h1>Quản lý người dùng</h1>

      <a-space wrap>
        <a-button :loading="loading" @click="fetchUsers">
          <template #icon><ReloadOutlined /></template>
          Làm mới
        </a-button>

        <a-button type="primary" @click="openCreateModal">
          <template #icon><PlusOutlined /></template>
          Thêm người dùng
        </a-button>
      </a-space>
    </div>

    <AppStateBox
      v-if="loading && !hasLoaded"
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
      :loading="loading"
      @edit="openEditModal"
      @delete="handleDeleteUser"
    />

    <UserFormModal
      :open="isModalOpen"
      :user="editingUser"
      :roles="roles"
      :devices="devices"
      :loading-options="loadingOptions"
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
