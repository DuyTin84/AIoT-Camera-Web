<script setup>
import { ref, watch } from "vue";
import { useRoute } from "vue-router";

import AppSidebar from "../components/layout/AppSidebar.vue";
import AppHeader from "../components/layout/AppHeader.vue";

const route = useRoute();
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
</script>

<template>
  <div class="main-layout">
    <div
      v-if="isSidebarOpen"
      class="sidebar-backdrop"
      @click="closeSidebar"
    ></div>

    <AppSidebar :is-open="isSidebarOpen" @close="closeSidebar" />

    <div class="main-content">
      <AppHeader @open-menu="openSidebar" />
      <main class="page-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.main-layout {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  min-height: 100vh;
}

.main-content {
  min-width: 0;
}

.page-content {
  padding: 24px;
}

.sidebar-backdrop {
  display: none;
}

@media (max-width: 768px) {
  .main-layout {
    grid-template-columns: 1fr;
  }

  .page-content {
    padding: 16px;
    margin-bottom: 50px;
  }

  .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.5);
    z-index: 40;
  }
}
</style>
