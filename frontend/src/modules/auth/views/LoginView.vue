<script setup>
import { computed, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { App as AntdApp } from "ant-design-vue";
import { UserOutlined, LockOutlined } from "@ant-design/icons-vue";
import { useI18n } from "vue-i18n";

import { useAuth } from "../composables/useAuth.js";
import { errorMessage } from "../../../services/api.js";

const { t } = useI18n();

const { message } = AntdApp.useApp();

const route = useRoute();
const router = useRouter();
const { login, getDefaultRoute, hasPermission } = useAuth();

const formState = reactive({
  username: "",
  password: "",
});

const error = ref("");
const submitting = ref(false);

const sessionNotice = computed(() =>
  route.query.reason === "session_expired" && !error.value
    ? t("errors.AUTH_SESSION_EXPIRED")
    : "",
);

const rules = {
  username: [
    {
      required: true,
      validator: (_, value) => {
        if (!value || !value.trim()) {
          return Promise.reject("Vui lòng nhập tên đăng nhập.");
        }
        if (value.trim().length < 3 || value.trim().length > 50) {
          return Promise.reject(
            "Tên đăng nhập phải có độ dài từ 3 đến 50 ký tự.",
          );
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
  password: [
    {
      required: true,
      validator: (_, value) => {
        if (!value || !value.trim()) {
          return Promise.reject("Vui lòng nhập mật khẩu.");
        }
        if (value.trim().length < 6 || value.trim().length > 50) {
          return Promise.reject("Mật khẩu phải có độ dài từ 6 đến 50 ký tự.");
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
};

async function handleSubmit() {
  error.value = "";
  submitting.value = true;

  try {
    await login({
      username: formState.username.trim(),
      password: formState.password,
    });

    // const redirect = route.query.redirect;
    // const target =
    //   typeof redirect === "string" &&
    //   redirect.startsWith("/") &&
    //   !redirect.startsWith("//")
    //     ? redirect
    //     : getDefaultRoute();

    // await router.replace(target);

    const redirect = route.query.redirect;
    const isSafePath =
      typeof redirect === "string" &&
      redirect.startsWith("/") &&
      !redirect.startsWith("//");

    const resolved = isSafePath ? router.resolve(redirect) : null;
    const canAccessRedirect =
      resolved?.meta?.requiresAuth &&
      resolved.name !== "forbidden" &&
      hasPermission(resolved.meta.permission);

    await router.replace(canAccessRedirect ? redirect : getDefaultRoute());

    message.success("Đăng nhập thành công");
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <main class="login-page">
    <a-card class="login-card" :body-style="{ padding: '28px 24px' }">
      <div class="login-header">
        <h1>AIoT Camera</h1>
        <a-typography-text type="secondary">
          Đăng nhập để truy cập vào hệ thống
        </a-typography-text>
      </div>

      <a-form
        :model="formState"
        :rules="rules"
        layout="vertical"
        @finish="handleSubmit"
      >
        <a-form-item label="Tên đăng nhập" name="username">
          <a-input
            v-model:value="formState.username"
            size="large"
            autocomplete="username"
            placeholder="Nhập tên đăng nhập"
            :disabled="submitting"
          >
            <template #prefix>
              <UserOutlined style="color: #94a3b8" />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item label="Mật khẩu" name="password">
          <a-input-password
            v-model:value="formState.password"
            size="large"
            autocomplete="current-password"
            placeholder="Nhập mật khẩu"
            :disabled="submitting"
          >
            <template #prefix>
              <LockOutlined style="color: #94a3b8" />
            </template>
          </a-input-password>
        </a-form-item>

        <a-alert
          v-if="sessionNotice"
          type="warning"
          :message="sessionNotice"
          show-icon
          class="form-alert"
        />

        <a-alert
          v-if="error"
          type="error"
          :message="error"
          show-icon
          class="form-alert"
        />

        <a-form-item style="margin-bottom: 0">
          <a-button
            type="primary"
            html-type="submit"
            size="large"
            block
            :loading="submitting"
          >
            Đăng nhập
          </a-button>
        </a-form-item>
      </a-form>
    </a-card>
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

.form-alert {
  margin-bottom: 16px;
}
</style>
