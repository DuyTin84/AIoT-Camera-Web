<script setup>
import { ref, onMounted } from "vue";

import { getDevices } from "../services/device.api.js";
import { errorMessage } from "../../../services/api.js";

const devices = ref([]); //Lưu danh sách camera
const loading = ref(false); //Quản lý trạng thái tải dữ liệu
const error = ref(""); //Lưu thông báo lỗi nếu có

async function fetchDevices() {
  loading.value = true;
  error.value = "";

  try {
    const result = await getDevices();

    devices.value = result.data; //Truy cập hoặc cập nhật giá trị của ref trong JavaScript
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    //Luôn kết thúc trạng thái Loading dù thành công hay thất bại
    loading.value = false;
  }
}

onMounted(() => {
  //Khi component được gắn vào DOM, gọi hàm fetchDevices để tải danh sách camera từ API
  fetchDevices();
});
</script>

<template>
  <section>
    <h1>Danh sách camera</h1>

    <p v-if="loading">Đang tải dữ liệu...</p>

    <p v-else-if="error">{{ error }}</p>

    <p v-else-if="devices.length === 0">Không có camera nào.</p>

    <div v-else>
      <div v-for="device in devices" :key="device._id" class="device-card">
        <h3>{{ device.name }}</h3>

        <p>Mã camera: {{ device.cameraCode }}</p>

        <p>Vị trí: {{ device.location }}</p>

        <p>Trạng thái: {{ device.status }}</p>

        <RouterLink :to="`/devices/${device._id}`">Xem chi tiết</RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.device-card {
  margin-top: 16px;
  padding: 20px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}
</style>
