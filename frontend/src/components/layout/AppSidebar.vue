<template>
  <aside class="sidebar">
    <h2 class="brand">AIoT Camera</h2>

    <nav class="navigation">
      <RouterLink to="/devices">Danh sách camera</RouterLink>
      <!-- <RouterLink to="/about">About</RouterLink>
      <RouterLink to="/contact">Contact</RouterLink> -->
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  background-color: #172435;
  color: white;
  padding: 24px 16px;
}

.brand {
  font-size: 20px;
  margin-bottom: 32px;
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
</style>
