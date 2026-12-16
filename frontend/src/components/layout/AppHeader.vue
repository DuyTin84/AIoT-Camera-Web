<script setup>
import { useRouter } from "vue-router";
import { useAuth } from "../../modules/auth/composables/useAuth.js";

const emit = defineEmits(["open-menu"]);

const router = useRouter();
const { user, logout } = useAuth();

async function handleLogout() {
  logout();
  await router.replace({ name: "login" });
}
</script>

<template>
  <header class="app-header">
    <div class="header-left">
      <button type="button" class="menu-btn" @click="emit('open-menu')">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
      <h3 class="title">Hệ thống Quản lý camera</h3>
    </div>
    <div class="header-right">
      <span v-if="user" class="user-name">{{
        user.fullName || user.username
      }}</span>
      <button type="button" class="logout-btn" @click="handleLogout">
        Đăng xuất
      </button>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid #e2e8f0;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-header h3 {
  font-size: 17px;
  font-weight: 600;
  margin: 0;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
}

.logout-btn {
  padding: 6px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #f8fafc;
  color: #334155;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.logout-btn:hover {
  background: #f1f5f9;
}

.menu-btn {
  display: none;
  background: transparent;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 18px;
  line-height: 1;
  color: #1e293b;
  cursor: pointer;
}

@media (max-width: 768px) {
  .app-header {
    padding: 14px 16px;
  }

  .menu-btn {
    display: inline-flex; /*Chi hien thi tren mobile */
    align-items: center;
    justify-content: center;
  }

  .user-name {
    display: none; /*An ten nguoi dung tren mobile */
  }
}
</style>
