<script setup>
defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["close"]);
</script>

<template>
  <aside class="sidebar" :class="{ 'sidebar--open': isOpen }">
    <div class="sidebar-header">
      <h2 class="brand">AIoT Camera</h2>

      <button type="button" class="close-btn" @click="emit('close')">
        &times;
      </button>
    </div>

    <nav class="navigation">
      <RouterLink to="/devices" @click="emit('close')"
        >Danh sách camera</RouterLink
      >
      <RouterLink to="/users" @click="emit('close')"
        >Danh sách người dùng</RouterLink
      >
      <RouterLink to="/roles" @click="emit('close')"
        >Danh sách vai trò</RouterLink
      >

      <RouterLink to="/permissions" @click="emit('close')"
        >Danh sách quyền</RouterLink
      >
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  background-color: #172435;
  color: white;
  padding: 24px 16px;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  /* padding-bottom: 8px;
  border-bottom: 1px solid #949494; */
}

.brand {
  font-size: 20px;
  /* margin-bottom: 32px; */
}

.close-btn {
  display: none;
  background: transparent;
  border: none;
  color: #cbd5e1;
  /*border: 1px solid #cbd5e1;
  border-radius: 6px;*/
  cursor: pointer;
  padding: 4px 8px;
}

.navigation {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.navigation a {
  display: block;
  padding: 12px;
  border-radius: 6px;
  color: #cbd5e1;
  text-decoration: none;
}

.navigation a:hover,
.navigation a.router-link-active {
  color: white;
  background: #2563eb;
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed; /*Cho phep sidebar co vi tri tuyet doi tren mobile */
    top: 0;
    left: 0;
    bottom: 0;
    width: 260px;
    transform: translateX(-100%); /*An sidebar mac dinh tren mobile */
    transition: transform 0.25s ease; /*Them hieu ung chuyen dong khi hien thi sidebar */
    z-index: 50;
  }

  .sidebar.sidebar--open {
    transform: translateX(0); /*Hien thi sidebar khi isOpen = true */
  }

  .close-btn {
    display: block; /*Hien thi nut dong sidebar tren mobile */
  }
}
</style>
