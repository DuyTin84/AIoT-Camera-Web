<script setup>
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useAuth } from "../composables/useAuth.js";
import { errorMessage } from "../../../services/api.js";

const route = useRoute();
const router = useRouter();
const { login } = useAuth();

const username = ref("");
const password = ref("");
const error = ref("");
const submitting = ref(false);

async function handleSubmit() {
  error.value = "";

  const trimmedUsername = username.value.trim();

  if (!trimmedUsername || !password.value) {
    error.value = "Vui lòng nhập tên đăng nhập và mật khẩu.";
    return;
  }

  submitting.value = true;

  try {
    await login({
      username: trimmedUsername,
      password: password.value,
    });

    const redirect = route.query.redirect;
    const target =
      typeof redirect === "string" &&
      redirect.startsWith("/") &&
      !redirect.startsWith("//")
        ? redirect
        : "/devices";

    await router.replace(target);
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-card">
      <div class="login-header">
        <h1>AIoT Camera</h1>
        <p>Đăng nhập để truy cập vào hệ thống</p>
      </div>

      <form class="login-form" novalidate @submit.prevent="handleSubmit">
        <div class="form-field">
          <label for="username">Tên đăng nhập</label>
          <input
            id="username"
            v-model="username"
            type="text"
            autocomplete="username"
            placeholder="Nhập tên đăng nhập"
            :disabled="submitting"
          />
        </div>

        <div class="form-field">
          <label for="password">Mật khẩu</label>
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder="Nhập mật khẩu"
            :disabled="submitting"
          />
        </div>

        <p v-if="error" class="form-error" role="alert">{{ error }}</p>

        <button type="submit" class="submit-btn" :disabled="submitting">
          {{ submitting ? "Đang đăng nhập..." : "Đăng nhập" }}
        </button>
      </form>
    </section>
  </main>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background-color: #f1f5f9;
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 28px 24px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}

.login-header {
  text-align: center;
  margin-bottom: 24px;
}

.login-header h1 {
  margin: 0 0 6px;
  font-size: 22px;
  color: #0f172a;
}

.login-header p {
  margin: 0;
  font-size: 14px;
  color: #64748b;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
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
  height: 40px;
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

.form-error {
  margin: 0;
  padding: 10px 12px;
  border-radius: 6px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 13px;
}

.submit-btn {
  height: 40px;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.submit-btn:hover:not(:disabled) {
  /*Khi di chuột vào nút đăng nhập và nút không bị vô hiệu hóa*/
  background: #1d4ed8;
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
