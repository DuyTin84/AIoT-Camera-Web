<script setup>
import { ref } from "vue";

const devices = ref([
  {
    _id: "6b178c2cf29db3419142d509",
    cameraCode: "CAMERATEST001",
    name: "Camera 01",
    status: "online",
  },
]);
</script>

<template>
  <section>
    <h1>Danh sách camera</h1>

    <p>Theo dõi trạng thái hoạt động của thiết bị.</p>

    <div v-for="device in devices" :key="device._id" class="device-card">
      <h3>{{ device.name }}</h3>
      <p>Mã camera: {{ device.cameraCode }}</p>
      <p>Trạng thái: {{ device.status }}</p>

      <RouterLink :to="`/devices/${device._id}`">Xem chi tiết</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.device-card {
  margin-top: 20px;
  padding: 20px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}
</style>
