<script setup>
import { useRouter } from "vue-router";
import { App as AntdApp } from "ant-design-vue";
import {
  MenuOutlined,
  LogoutOutlined,
  UserOutlined,
} from "@ant-design/icons-vue";
import { useAuth } from "../../modules/auth/composables/useAuth.js";

defineProps({
  isMobile: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["open-menu"]);

const { message } = AntdApp.useApp();
const router = useRouter();
const { user, logout } = useAuth();

async function handleLogout() {
  await logout();
  await router.replace({ name: "login" });
  message.success("Đăng xuất thành công");
}
</script>

<template>
  <a-layout-header class="app-header">
    <div class="header-left">
      <a-button v-if="isMobile" type="text" @click="emit('open-menu')">
        <template #icon><MenuOutlined /></template>
      </a-button>
      <span class="title">Hệ thống Quản lý camera</span>
    </div>

    <a-space :size="12">
      <a-space v-if="user && !isMobile" :size="8">
        <a-avatar size="small" style="background-color: #2563eb">
          <template #icon><UserOutlined /></template>
        </a-avatar>
        <span class="user-name">{{ user.fullName || user.username }}</span>
      </a-space>

      <a-button @click="handleLogout">
        <template #icon><LogoutOutlined /></template>
      </a-button>
    </a-space>
  </a-layout-header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 24px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  line-height: normal;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
}

@media (max-width: 768px) {
  .app-header {
    padding: 0 16px;
  }
}
</style>
