<script setup>
import { ref, reactive, computed, watch, nextTick } from "vue";

const ROLE_CODE_PATTERN = /^[a-z0-9_-]+$/;

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  role: {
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

const isEditMode = computed(() => Boolean(props.role));

const rules = {
  code: [
    {
      required: true,
      validator: (_, value) => {
        const normalized = (value || "").trim().toLowerCase();
        if (!normalized) {
          return Promise.reject("Vui lòng nhập mã vai trò.");
        }
        if (normalized.length < 2 || normalized.length > 50) {
          return Promise.reject("Mã vai trò phải có độ dài từ 2 đến 50 ký tự.");
        }
        if (!ROLE_CODE_PATTERN.test(normalized)) {
          return Promise.reject(
            "Mã vai trò chỉ được chứa chữ thường, số, dấu gạch ngang và dấu gạch dưới.",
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
          return Promise.reject("Vui lòng nhập tên vai trò.");
        }
        if (trimmed.length < 2 || trimmed.length > 100) {
          return Promise.reject(
            "Tên vai trò phải có độ dài từ 2 đến 100 ký tự.",
          );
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
          return Promise.reject("Mô tả vai trò không được vượt quá 255 ký tự.");
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
};

watch(
  () => [props.open, props.role],
  async ([isOpen, currentRole]) => {
    if (!isOpen) return;

    if (currentRole) {
      formState.code = currentRole.code || "";
      formState.name = currentRole.name || "";
      formState.description = currentRole.description || "";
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
    :title="isEditMode ? 'Cập nhật vai trò' : 'Thêm vai trò'"
    :confirm-loading="submitting"
    :mask-closable="!submitting"
    :closable="!submitting"
    :cancel-button-props="{ disabled: submitting }"
    :ok-text="isEditMode ? 'Lưu thay đổi' : 'Thêm vai trò'"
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
      <a-form-item label="Mã vai trò" name="code">
        <a-input
          v-model:value="formState.code"
          placeholder="VD: operator, viewer"
          :disabled="submitting"
          @press-enter="handleSubmit"
        />
      </a-form-item>

      <a-form-item label="Tên vai trò" name="name">
        <a-input
          v-model:value="formState.name"
          placeholder="VD: Người vận hành"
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
          placeholder="Mô tả ngắn gọn về vai trò"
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
