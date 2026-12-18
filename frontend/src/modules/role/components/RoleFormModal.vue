<script setup>
import { ref, computed, watch } from "vue";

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

const code = ref("");
const name = ref("");
const description = ref("");
const validationError = ref("");

const isEditMode = computed(() => Boolean(props.role));

watch(
  () => [props.open, props.role],
  ([isOpen, currentRole]) => {
    if (!isOpen) return;

    validationError.value = "";

    if (currentRole) {
      code.value = currentRole.code || "";
      name.value = currentRole.name || "";
      description.value = currentRole.description || "";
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
    validationError.value = "Vui lòng nhập mã vai trò.";
    return;
  }

  if (normalizedCode.length < 2 || normalizedCode.length > 50) {
    validationError.value = "Mã vai trò phải có độ dài từ 2 đến 50 ký tự.";
    return;
  }

  if (!ROLE_CODE_PATTERN.test(normalizedCode)) {
    validationError.value =
      "Mã vai trò chỉ được chứa chữ thường, số, dấu gạch ngang và dấu gạch dưới.";
    return;
  }

  if (!trimmedName) {
    validationError.value = "Vui lòng nhập tên vai trò.";
    return;
  }

  if (trimmedName.length < 2 || trimmedName.length > 100) {
    validationError.value = "Tên vai trò phải có độ dài từ 2 đến 100 ký tự.";
    return;
  }

  if (trimmedDescription.length > 255) {
    validationError.value = "Mô tả vai trò không được vượt quá 255 ký tự.";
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
      :aria-label="isEditMode ? 'Cập nhật vai trò' : 'Thêm vai trò'"
    >
      <div class="modal-header">
        <h2>{{ isEditMode ? "Cập nhật vai trò" : "Thêm vai trò" }}</h2>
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
          <label for="role-code">Mã vai trò *</label>
          <input
            id="role-code"
            type="text"
            v-model="code"
            placeholder="VD: operator, viewer"
            :disabled="submitting"
          />
        </div>

        <div class="form-field">
          <label for="role-name">Tên vai trò *</label>
          <input
            id="role-name"
            v-model="name"
            type="text"
            placeholder="VD: Người vận hành"
            :disabled="submitting"
          />
        </div>

        <div class="form-field">
          <label for="role-description">Mô tả</label>
          <textarea
            id="role-description"
            v-model="description"
            placeholder="Mô tả ngắn gọn về vai trò"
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
                  : "Thêm vai trò"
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
