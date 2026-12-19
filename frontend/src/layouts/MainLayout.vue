<script setup>
import { ref, computed, watch } from "vue";
import { useRoute } from "vue-router";
import { Grid } from "ant-design-vue";

import AppSidebar from "../components/layout/AppSidebar.vue";
import AppHeader from "../components/layout/AppHeader.vue";

const route = useRoute();
const screens = Grid.useBreakpoint();

const isMobile = computed(() => screens.value.md === false);
const isSidebarOpen = ref(false);

function openSidebar() {
  isSidebarOpen.value = true;
}

function closeSidebar() {
  isSidebarOpen.value = false;
}

watch(
  () => route.fullPath,
  () => {
    closeSidebar();
  },
);

watch(isMobile, (mobile) => {
  if (!mobile) {
    closeSidebar();
  }
});
</script>

<template>
  <a-layout class="main-layout">
    <a-layout-sider
      v-if="!isMobile"
      :width="240"
      theme="dark"
      class="desktop-sider"
    >
      <AppSidebar :is-mobile="false" />
    </a-layout-sider>

    <a-drawer
      v-else
      :open="isSidebarOpen"
      placement="left"
      :width="260"
      :closable="false"
      :body-style="{ padding: 0, background: '#001529' }"
      @close="closeSidebar"
    >
      <AppSidebar :is-mobile="true" @close="closeSidebar" />
    </a-drawer>

    <a-layout>
      <AppHeader :is-mobile="isMobile" @open-menu="openSidebar" />

      <a-layout-content class="page-content">
        <RouterView />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<style scoped>
.main-layout {
  min-height: 100vh;
}

.desktop-sider {
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
}

.page-content {
  padding: 24px;
  background: #f1f5f9;
}

@media (max-width: 768px) {
  .page-content {
    padding: 16px;
  }
}
</style>
