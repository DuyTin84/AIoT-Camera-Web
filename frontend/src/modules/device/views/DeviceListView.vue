<script setup>
import { ref, onMounted } from "vue";

import { getDevices } from "../services/device.api.js";
import { errorMessage } from "../../../services/api.js";

import DeviceSummary from "../components/DeviceSummary.vue";
import DeviceTable from "../components/DeviceTable.vue";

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
  <section class="device-page">
    <div class="page-header">
      <div>
        <h1>Danh sách camera</h1>

        <!-- <p>Giám sát trạng thái hoạt động của thiết bị</p> -->
      </div>

      <button class="refresh-button" :disabled="loading" @click="fetchDevices">
        {{ loading ? "Đang tải..." : "Làm mới" }}
      </button>
    </div>

    <!--Loading-->
    <div v-if="loading" class="state-box">Đang tải dữ liệu...</div>

    <!--Error-->
    <div v-else-if="error" class="state-box error-box">{{ error }}</div>

    <!--Dữ liệu-->
    <template v-else>
      <DeviceSummary :devices="devices" />
      <div v-if="devices.length === 0" class="state-box">
        Không có camera nào.
      </div>
      <DeviceTable v-else :devices="devices" />
    </template>
  </section>
</template>

<style scoped>
.device-page {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.page-header p {
  color: #64748b;
  font-size: 14px;
}

.refresh-button {
  padding: 8px 18px;
  color: white;
  background: #2563eb;
  border: none;
  border-radius: 6px;
}

.refresh-button:hover {
  background: #1d4ed8;
}

.refresh-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.state-box {
  padding: 32px;
  text-align: center;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.error-box {
  color: #b91c1c;
}
</style>
