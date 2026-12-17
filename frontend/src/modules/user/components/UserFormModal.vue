<script setup>
import { ref, computed, watch } from "vue";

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

const username = ref("");
const fullName = ref("");
const password = ref("");
const isActive = ref(true);
const validationErrors = ref("");

const isEditMode = computed(() => Boolean(props.user));

watch(
  () => [props.open, props.user],
  ([isOpen, currentUser]) => {
    if (!isOpen) return;

    validationErrors.value = "";
    if (currentUser) {
      username.value = currentUser.username || "";
      fullName.value = currentUser.fullName || "";
      password.value = "";
      isActive.value = Boolean(currentUser.isActive);
    } else {
      username.value = "";
      fullName.value = "";
      password.value = "";
      isActive.value = true;
    }
  },
  { immediate: true },
);

function handleClose() {
  if (props.submitting) return;
  emit("close");
}

function handleSubmit() {
  validationErrors.value = "";

  const normalizedUsername = username.value.trim().toLowerCase();
  const trimmedFullName = fullName.value.trim();

  if (!normalizedUsername) {
    validationErrors.value = "Vui lòng nhập tên đăng nhập.";
    return;
  }

  if (normalizedUsername.length < 3 || normalizedUsername.length > 50) {
    validationErrors.value = "Tên đăng nhập phải có độ dài từ 3 đến 50 ký tự.";
    return;
  }

  if (!USERNAME_PATTERN.test(normalizedUsername)) {
    validationErrors.value =
      "Tên đăng nhập chỉ được chứa chữ thường, số, dấu chấm, dấu gạch dưới và dấu gạch ngang.";
    return;
  }

  if (trimmedFullName.length > 100) {
    validationErrors.value = "Họ và tên không được vượt quá 100 ký tự.";
    return;
  }

  if (!isEditMode.value && !password.value) {
    validationErrors.value = "Vui lòng nhập mật khẩu.";
    return;
  }

  if (
    password.value &&
    (password.value.length < 6 || password.value.length > 128)
  ) {
    validationErrors.value = "Mật khẩu phải có độ dài từ 6 đến 128 ký tự.";
    return;
  }

  const payload = {
    username: normalizedUsername,
    fullName: trimmedFullName,
    isActive: isActive.value,
  };

  if (password.value) {
    payload.password = password.value;
  }

  emit("submit", payload);
}
</script>

<template>
  <div v-if="open" class="modal-backdrop" @click.self="handleClose">
    <section
      class="modal-card"
      role="dialog"
      aria-modal="true"
      :aria-label="isEditMode ? 'Cập nhật người dùng' : 'Thêm người dùng'"
    >
      <div class="modal-header">
        <h2>{{ isEditMode ? "Cập nhật người dùng" : "Thêm người dùng" }}</h2>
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
          <label for="user-username">Tên đăng nhập *</label>
          <input
            id="user-username"
            type="text"
            v-model="username"
            placeholder="Nhập tên đăng nhập"
            :disabled="submitting"
          />
        </div>

        <div class="form-field">
          <label for="user-fullname">Họ và tên</label>
          <input
            id="user-fullname"
            type="text"
            v-model="fullName"
            placeholder="Nhập họ và tên"
            :disabled="submitting"
          />
        </div>

        <div class="form-field">
          <label for="user-password">{{
            isEditMode ? "Mật khẩu mới (để trống nếu không đổi)" : "Mật khẩu *"
          }}</label>
          <input
            id="user-password"
            type="password"
            v-model="password"
            :placeholder="
              isEditMode ? 'Nhập mật khẩu mới' : 'Tối thiểu 6 ký tự'
            "
            :disabled="submitting"
          />
        </div>

        <label class="checkbox-field">
          <input
            v-model="isActive"
            type="checkbox"
            :disabled="submitting || isSelf"
          />
          <span>Tài khoản đang hoạt động</span>
        </label>
        <p v-if="isSelf" class="field-hint">
          Không thể tự khóa tài khoản đang đăng nhập
        </p>

        <p
          v-if="validationErrors || submitError"
          class="form-error"
          role="alert"
        >
          {{ validationErrors || submitError }}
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
                  : "Thêm người dùng"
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

.form-field input {
  height: 38px;
  padding: 0 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  color: #0f172a;
}

.form-field input:focus {
  outline: none;
  border-color: #2563eb;
}

.checkbox-field {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #334155;
  cursor: pointer;
}

.field-hint {
  margin: -8px 0 0;
  font-size: 12px;
  color: #64748b;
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
