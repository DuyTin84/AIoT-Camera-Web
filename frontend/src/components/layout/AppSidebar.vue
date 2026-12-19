<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  VideoCameraOutlined,
  UserOutlined,
  SafetyOutlined,
  KeyOutlined,
  CloseOutlined,
} from "@ant-design/icons-vue";

defineProps({
  isMobile: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["close"]);

const route = useRoute();
const router = useRouter();

const selectedKeys = computed(() => {
  if (route.path.startsWith("/devices")) return ["/devices"];
  if (route.path.startsWith("/users")) return ["/users"];
  if (route.path.startsWith("/roles")) return ["/roles"];
  if (route.path.startsWith("/permissions")) return ["/permissions"];
  return [];
});

function handleMenuClick({ key }) {
  if (route.path !== key) {
    router.push(key);
  }
  emit("close");
}
</script>

<template>
  <div class="sidebar-inner">
    <div class="sidebar-header">
      <span class="brand">AIoT Camera</span>
      <a-button
        v-if="isMobile"
        type="text"
        class="close-btn"
        @click="emit('close')"
      >
        <template #icon><CloseOutlined /></template>
      </a-button>
    </div>

    <a-menu
      theme="dark"
      mode="inline"
      :selected-keys="selectedKeys"
      @click="handleMenuClick"
    >
      <a-menu-item key="/devices">
        <template #icon><VideoCameraOutlined /></template>
        Danh sách camera
      </a-menu-item>

      <a-menu-item key="/users">
        <template #icon><UserOutlined /></template>
        Danh sách người dùng
      </a-menu-item>

      <a-menu-item key="/roles">
        <template #icon><SafetyOutlined /></template>
        Danh sách vai trò
      </a-menu-item>

      <a-menu-item key="/permissions">
        <template #icon><KeyOutlined /></template>
        Danh sách quyền
      </a-menu-item>
    </a-menu>
  </div>
</template>

<style scoped>
.sidebar-inner {
  height: 100%;
  background: #001529;
}

.sidebar-header {
  height: 64px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.brand {
  color: #ffffff;
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
}

.close-btn {
  color: rgba(255, 255, 255, 0.85);
}

.close-btn:hover {
  color: #ffffff;
}
</style>
