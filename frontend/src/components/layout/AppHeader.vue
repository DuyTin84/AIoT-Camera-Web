<script setup>
const emit = defineEmits(["open-menu"]);
</script>

<template>
  <header class="app-header">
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
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid #e2e8f0;
}

.app-header h3 {
  font-size: 17px;
  font-weight: 600;
  margin: 0;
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
}
</style>
