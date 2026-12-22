<script setup>
import { ref, reactive, computed, watch, nextTick } from "vue";

const USERNAME_PATTERN = /^[a-z0-9._-]+$/;

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  user: {
    type: Object,
    default: null,
  },
  roles: {
    type: Array,
    default: () => [],
  },
  devices: {
    type: Array,
    default: () => [],
  },
  loadingOptions: {
    type: Boolean,
    default: false,
  },
  isSelf: {
    type: Boolean,
    default: false,
  },
  submitting: {
    type: Boolean,
    default: false,
  },
  submitError: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["close", "submit"]);

const formRef = ref(null);
const formState = reactive({
  username: "",
  fullName: "",
  password: "",
  roleIds: [],
  deviceIds: [],
  isActive: true,
});

const isEditMode = computed(() => Boolean(props.user));

const roleOptions = computed(() =>
  props.roles.map((role) => ({
    value: role.id,
    label: `${role.name} - ${role.code}`,
  })),
);

const deviceOptions = computed(() =>
  props.devices.map((device) => ({
    value: device._id || device.id,
    label:
      device.name && device.name !== device.cameraCode
        ? `${device.cameraCode} - ${device.name}`
        : device.cameraCode,
  })),
);

const hasAdminRoleSelected = computed(() =>
  props.roles.some(
    (role) => role.code === "admin" && formState.roleIds.includes(role.id),
  ),
);

const rules = computed(() => ({
  username: [
    {
      required: true,
      validator: (_, value) => {
        const normalized = (value || "").trim().toLowerCase();
        if (!normalized) {
          return Promise.reject("Vui lòng nhập tên đăng nhập.");
        }
        if (normalized.length < 3 || normalized.length > 50) {
          return Promise.reject(
            "Tên đăng nhập phải có độ dài từ 3 đến 50 ký tự.",
          );
        }
        if (!USERNAME_PATTERN.test(normalized)) {
          return Promise.reject(
            "Tên đăng nhập chỉ được chứa chữ thường, số, dấu chấm, dấu gạch dưới và dấu gạch ngang.",
          );
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
  fullName: [
    {
      validator: (_, value) => {
        if ((value || "").trim().length > 100) {
          return Promise.reject("Họ và tên không được vượt quá 100 ký tự.");
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
  password: [
    {
      required: !isEditMode.value,
      validator: (_, value) => {
        const pwd = value || "";
        if (!isEditMode.value && !pwd) {
          return Promise.reject("Vui lòng nhập mật khẩu.");
        }
        if (pwd && (pwd.length < 6 || pwd.length > 128)) {
          return Promise.reject("Mật khẩu phải có độ dài từ 6 đến 128 ký tự.");
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
}));

function filterOptions(input, option) {
  return (option?.label || "").toLowerCase().includes(input.toLowerCase());
}

function selectAllDevices() {
  formState.deviceIds = props.devices.map((device) => device._id || device.id);
}

function clearDevices() {
  formState.deviceIds = [];
}

watch(
  () => [props.open, props.user],
  async ([isOpen, currentUser]) => {
    if (!isOpen) return;

    if (currentUser) {
      formState.username = currentUser.username || "";
      formState.fullName = currentUser.fullName || "";
      formState.password = "";
      formState.roleIds = Array.isArray(currentUser.roleIds)
        ? [...currentUser.roleIds]
        : [];
      formState.deviceIds = Array.isArray(currentUser.deviceIds)
        ? [...currentUser.deviceIds]
        : [];
      formState.isActive = Boolean(currentUser.isActive);
    } else {
      formState.username = "";
      formState.fullName = "";
      formState.password = "";
      formState.roleIds = [];
      formState.deviceIds = [];
      formState.isActive = true;
    }

    await nextTick();
    formRef.value?.clearValidate();
  },
  { immediate: true },
);

function handleClose() {
  if (props.submitting) return;
  emit("close");
}

async function handleSubmit() {
  try {
    await formRef.value.validate();
  } catch {
    return;
  }

  const payload = {
    username: formState.username.trim().toLowerCase(),
    fullName: formState.fullName.trim(),
    isActive: formState.isActive,
    roleIds: [...formState.roleIds],
    deviceIds: [...formState.deviceIds],
  };

  if (formState.password) {
    payload.password = formState.password;
  }

  emit("submit", payload);
}
</script>

<template>
  <a-modal
    :open="open"
    :title="isEditMode ? 'Cập nhật người dùng' : 'Thêm người dùng'"
    :confirm-loading="submitting"
    :mask-closable="!submitting"
    :closable="!submitting"
    :cancel-button-props="{ disabled: submitting }"
    :ok-text="isEditMode ? 'Lưu thay đổi' : 'Thêm người dùng'"
    cancel-text="Hủy"
    @ok="handleSubmit"
    @cancel="handleClose"
  >
    <a-form
      ref="formRef"
      :model="formState"
      :rules="rules"
      layout="vertical"
      class="modal-form"
    >
      <a-form-item label="Tên đăng nhập" name="username">
        <a-input
          v-model:value="formState.username"
          placeholder="Nhập tên đăng nhập"
          :disabled="submitting"
          @press-enter="handleSubmit"
        />
      </a-form-item>

      <a-form-item label="Họ và tên" name="fullName">
        <a-input
          v-model:value="formState.fullName"
          placeholder="Nhập họ và tên"
          :disabled="submitting"
          @press-enter="handleSubmit"
        />
      </a-form-item>

      <a-form-item
        :label="
          isEditMode ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu'
        "
        name="password"
      >
        <a-input-password
          v-model:value="formState.password"
          :placeholder="isEditMode ? 'Nhập mật khẩu mới' : 'Tối thiểu 6 ký tự'"
          :disabled="submitting"
          @press-enter="handleSubmit"
        />
      </a-form-item>

      <a-form-item label="Vai trò" name="roleIds">
        <a-select
          v-model:value="formState.roleIds"
          mode="multiple"
          allow-clear
          show-search
          max-tag-count="responsive"
          :loading="loadingOptions"
          :disabled="submitting"
          :options="roleOptions"
          :filter-option="filterOptions"
          placeholder="Chọn vai trò người dùng"
        />
      </a-form-item>

      <!-- <a-form-item
        label="Camera được giao"
        name="deviceIds"
        :extra="
          hasAdminRoleSelected
            ? 'Tài khoản có vai trò Admin sẽ có quyền truy cập tất cả camera'
            : 'Chỉ định các camera người dùng được phép truy cập'
        "
      >
        <a-select
          v-model:value="formState.deviceIds"
          mode="multiple"
          allow-clear
          show-search
          max-tag-count="responsive"
          :loading="loadingOptions"
          :disabled="submitting"
          :options="deviceOptions"
          :filter-option="filterOptions"
          placeholder="Chọn camera được giao cho người dùng"
        />
      </a-form-item> -->

      <a-form-item
        name="deviceIds"
        :extra="
          hasAdminRoleSelected
            ? 'Tài khoản có vai trò Admin sẽ có quyền truy cập tất cả camera'
            : 'Chỉ định các camera người dùng được phép truy cập'
        "
      >
        <template #label>
          <div class="field-label-row">
            <span>Camera được giao ({{ formState.deviceIds.length }})</span>
            <a-space :size="4">
              <a-button
                type="link"
                size="small"
                :disabled="
                  submitting ||
                  loadingOptions ||
                  !deviceOptions.length === 0 ||
                  hasAdminRoleSelected
                "
                @click="selectAllDevices"
              >
                Chọn tất cả
              </a-button>
              <a-button
                type="link"
                size="small"
                :disabled="submitting || formState.deviceIds.length === 0"
                @click="clearDevices"
              >
                Bỏ chọn
              </a-button>
            </a-space>
          </div>
        </template>

        <a-select
          v-model:value="formState.deviceIds"
          mode="multiple"
          allow-clear
          show-search
          max-tag-count="responsive"
          :loading="loadingOptions"
          :disabled="submitting || hasAdminRoleSelected"
          :options="deviceOptions"
          :filter-option="filterOptions"
          placeholder="Chọn camera được giao cho người dùng"
        />
      </a-form-item>

      <a-form-item
        style="margin-bottom: 12px"
        :extra="isSelf ? 'Không thể tự khóa tài khoản đang đăng nhập' : ''"
      >
        <a-space>
          <a-switch
            v-model:checked="formState.isActive"
            :disabled="submitting || isSelf"
          />
          <span>Tài khoản đang hoạt động</span>
        </a-space>
      </a-form-item>

      <a-alert
        v-if="submitError"
        type="error"
        :message="submitError"
        show-icon
      />
    </a-form>
  </a-modal>
</template>

<style scoped>
.modal-form {
  margin-top: 12px;
}

.field-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

:deep(.ant-form-item-label > label) {
  width: 100%;
}
</style>
