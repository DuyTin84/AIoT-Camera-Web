<script setup>
import { ref, computed, watch } from "vue";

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

const code = ref("");
const name = ref("");
const description = ref("");
const validationError = ref("");

const isEditMode = computed(() => Boolean(props.permission));

watch(
  () => [props.open, props.permission],
  ([isOpen, currentPermission]) => {
    if (!isOpen) return;

    validationError.value = "";

    if (currentPermission) {
      code.value = currentPermission.code || "";
      name.value = currentPermission.name || "";
      description.value = currentPermission.description || "";
    } else {
      code.value = "";
      name.value = "";
      description.value = "";
    }
  },
  { immediate: true },
);

function handleClose() {
  if (props.submitting) return;
  emit("close");
}

function handleSubmit() {
  validationError.value = "";

  const normalizedCode = code.value.trim().toLowerCase();
  const trimmedName = name.value.trim();
  const trimmedDescription = description.value.trim();

  if (!normalizedCode) {
    validationError.value = "Vui lòng nhập mã quyền.";
    return;
  }

  if (normalizedCode.length < 2 || normalizedCode.length > 80) {
    validationError.value = "Mã quyền phải có độ dài từ 2 đến 80 ký tự.";
    return;
  }

  if (!PERMISSION_CODE_PATTERN.test(normalizedCode)) {
    validationError.value =
      "Mã quyền chỉ được chứa chữ thường, số, dấu gạch dưới (_), dấu gạch ngang (-) và dấu hai chấm (:).";
    return;
  }

  if (!trimmedName) {
    validationError.value = "Vui lòng nhập tên quyền.";
    return;
  }

  if (trimmedName.length < 2 || trimmedName.length > 100) {
    validationError.value = "Tên quyền phải có độ dài từ 2 đến 100 ký tự.";
    return;
  }

  if (trimmedDescription.length > 255) {
    validationError.value = "Mô tả quyền không được vượt quá 255 ký tự.";
    return;
  }

  emit("submit", {
    code: normalizedCode,
    name: trimmedName,
    description: trimmedDescription,
  });
}
</script>

<template>
  <div v-if="open" class="modal-backdrop" @click.self="handleClose">
    <section
      class="modal-card"
      role="dialog"
      aria-modal="true"
      :aria-label="isEditMode ? 'Cập nhật quyền' : 'Thêm quyền mới'"
    >
      <div class="modal-header">
        <h2>{{ isEditMode ? "Cập nhật quyền" : "Thêm quyền mới" }}</h2>
        <button
          type="button"
          class="close-btn"
          :disabled="submitting"
          @click="handleClose"
        >
          &times;
        </button>
      </div>

      <form class="modal-form" novalidate @submit.prevent="handleSubmit">
        <div class="form-field">
          <label for="permission-code">Mã quyền *</label>
          <input
            id="permission-code"
            v-model="code"
            type="text"
            placeholder="VD: device:read, user:create"
            :disabled="submitting"
          />
        </div>

        <div class="form-field">
          <label for="permission-name">Tên quyền *</label>
          <input
            id="permission-name"
            v-model="name"
            type="text"
            placeholder="VD: Xem thiết bị, Tạo người dùng"
            :disabled="submitting"
          />
        </div>

        <div class="form-field">
          <label for="permission-description">Mô tả</label>
          <textarea
            id="permission-description"
            v-model="description"
            rows="3"
            placeholder="Mô tả ngắn gọn về chức năng của quyền"
            :disabled="submitting"
          ></textarea>
        </div>

        <p
          v-if="validationError || submitError"
          class="form-error"
          role="alert"
        >
          {{ validationError || submitError }}
        </p>

        <div class="modal-actions">
          <button
            type="button"
            class="btn-secondary"
            :disabled="submitting"
            @click="handleClose"
          >
            Hủy
          </button>

          <button type="submit" class="btn-primary" :disabled="submitting">
            {{
              submitting
                ? "Đang lưu..."
                : isEditMode
                  ? "Lưu thay đổi"
                  : "Thêm quyền"
            }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 60;
}

.modal-card {
  width: 100%;
  max-width: 440px;
  background: white;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  padding: 20px 24px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.modal-header h2 {
  margin: 0;
  font-size: 18px;
  color: #0f172a;
}

.close-btn {
  background: transparent;
  border: none;
  font-size: 24px;
  line-height: 1;
  color: #64748b;
  cursor: pointer;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-field label {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.form-field input,
.form-field textarea {
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
  color: #0f172a;
}

.form-field input {
  height: 38px;
}

.form-field textarea {
  resize: vertical;
}

.form-field input:focus,
.form-field textarea:focus {
  outline: none;
  border-color: #2563eb;
}

.form-error {
  margin: 0;
  padding: 10px 12px;
  border-radius: 6px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 13px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 6px;
}

.btn-secondary,
.btn-primary {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.btn-secondary {
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
}

.btn-secondary:hover:not(:disabled) {
  background: #f1f5f9;
}

.btn-primary {
  border: none;
  background: #2563eb;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn-secondary:disabled,
.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
