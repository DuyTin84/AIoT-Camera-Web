<script setup>
import { ref, reactive, computed, watch, nextTick } from "vue";

const PERMISSION_CODE_PATTERN = /^[a-z0-9:_-]+$/;

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  permission: {
    type: Object,
    default: null,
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
  code: "",
  name: "",
  description: "",
});

const isEditMode = computed(() => Boolean(props.permission));

const rules = {
  code: [
    {
      required: true,
      validator: (_, value) => {
        const normalized = (value || "").trim().toLowerCase();
        if (!normalized) {
          return Promise.reject("Vui lòng nhập mã quyền.");
        }
        if (normalized.length < 2 || normalized.length > 80) {
          return Promise.reject("Mã quyền phải có độ dài từ 2 đến 80 ký tự.");
        }
        if (!PERMISSION_CODE_PATTERN.test(normalized)) {
          return Promise.reject(
            "Mã quyền chỉ được chứa chữ thường, số, dấu gạch dưới (_), dấu gạch ngang (-) và dấu hai chấm (:).",
          );
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
  name: [
    {
      required: true,
      validator: (_, value) => {
        const trimmed = (value || "").trim();
        if (!trimmed) {
          return Promise.reject("Vui lòng nhập tên quyền.");
        }
        if (trimmed.length < 2 || trimmed.length > 100) {
          return Promise.reject("Tên quyền phải có độ dài từ 2 đến 100 ký tự.");
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
  description: [
    {
      validator: (_, value) => {
        if ((value || "").trim().length > 255) {
          return Promise.reject("Mô tả quyền không được vượt quá 255 ký tự.");
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
};

watch(
  () => [props.open, props.permission],
  async ([isOpen, currentPermission]) => {
    if (!isOpen) return;

    if (currentPermission) {
      formState.code = currentPermission.code || "";
      formState.name = currentPermission.name || "";
      formState.description = currentPermission.description || "";
    } else {
      formState.code = "";
      formState.name = "";
      formState.description = "";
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

  emit("submit", {
    code: formState.code.trim().toLowerCase(),
    name: formState.name.trim(),
    description: formState.description.trim(),
  });
}
</script>

<template>
  <a-modal
    :open="open"
    :title="isEditMode ? 'Cập nhật quyền' : 'Thêm quyền mới'"
    :confirm-loading="submitting"
    :mask-closable="!submitting"
    :closable="!submitting"
    :cancel-button-props="{ disabled: submitting }"
    :ok-text="isEditMode ? 'Lưu thay đổi' : 'Thêm quyền'"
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
      <a-form-item label="Mã quyền" name="code">
        <a-input
          v-model:value="formState.code"
          placeholder="VD: device:read, user:create"
          :disabled="submitting"
          @press-enter="handleSubmit"
        />
      </a-form-item>

      <a-form-item label="Tên quyền" name="name">
        <a-input
          v-model:value="formState.name"
          placeholder="VD: Xem thiết bị, Tạo người dùng"
          :disabled="submitting"
          @press-enter="handleSubmit"
        />
      </a-form-item>

      <a-form-item label="Mô tả" name="description">
        <a-textarea
          v-model:value="formState.description"
          :rows="3"
          :maxlength="255"
          show-count
          placeholder="Mô tả ngắn gọn về chức năng của quyền"
          :disabled="submitting"
        />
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
</style>
