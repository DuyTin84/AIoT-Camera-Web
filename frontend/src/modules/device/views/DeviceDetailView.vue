<script setup>
defineProps({
  id: {
    type: String,
    required: true,
  },
});
</script>

<template>
  <section>
    <RouterLink to="/devices">Quay lại danh sách</RouterLink>

    <h1>Chi tiết camera</h1>
    <p>ID thiết bị: {{ id }}</p>

    <p>Thông tin chi tiết về thiết bị sẽ được hiển thị ở đây.</p>
  </section>
</template>
