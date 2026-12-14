<script setup>
import { ref, watch } from "vue";

import { getDeviceDetail, getDeviceTelemetry } from "../services/device.api.js";

import { errorMessage } from "../../../services/api.js";

import { formatDateTime } from "../../../utils/date.util.js";

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
});

const device = ref(null); //Lưu thông tin chi tiết của camera
const telemetry = ref([]); //Lưu thông tin telemetry của camera
const pagination = ref(null); //Lưu thông tin phân trang của telemetry

const loading = ref(false); //Quản lý trạng thái tải dữ liệu
const error = ref(""); //Lưu thông báo lỗi nếu có

async function fetchDevice(id, signal) {
  loading.value = true;
  error.value = "";
  device.value = null; //Đặt lại giá trị của device khi bắt đầu tải dữ liệu mới
  telemetry.value = []; //Đặt lại giá trị của telemetry khi bắt đầu tải dữ liệu mới
  pagination.value = null; //Đặt lại giá trị của pagination khi bắt đầu tải dữ liệu mới

  try {
    const detailResult = await getDeviceDetail(id, { signal });

    const telemetryResult = await getDeviceTelemetry(id, 1, 20, { signal });

    if (signal.aborted) return; //Nếu request bị hủy, không cập nhật state

    device.value = detailResult.data; //Cập nhật thông tin chi tiết của camera
    telemetry.value = telemetryResult.data; //Cập nhật thông tin telemetry của camera
    pagination.value = telemetryResult.pagination; //Cập nhật thông tin phân trang của telemetry
  } catch (err) {
    if (!signal.aborted) {
      //Nếu request không bị hủy, cập nhật thông báo lỗi
      error.value = errorMessage(err);
    }
  } finally {
    if (!signal.aborted) {
      //Chỉ cập nhật trạng thái loading nếu request không bị hủy
      loading.value = false;
    }
  }
}

watch(
  () => props.id,
  (id, oldId, onCleanup) => {
    const controller = new AbortController(); //Tạo một controller mới để quản lý request hiện tại

    onCleanup(() => controller.abort()); //Khi props.id thay đổi hoặc component bị hủy, hủy request hiện tại
    fetchDevice(id, controller.signal);
  },
  { immediate: true }, //Chay ngay khi component được gắn vào DOM hoặc khi props.id thay đổi
);
</script>

<template>
  <section>
    <RouterLink to="/devices">Quay lại danh sách</RouterLink>

    <p v-if="loading">Đang tải dữ liệu...</p>

    <p v-else-if="error" class="error">{{ error }}</p>

    <div v-else-if="device">
      <h2>{{ device.name }}</h2>

      <p>Mã camera: {{ device.cameraCode }}</p>

      <p>Trạng thái: {{ device.status }}</p>

      <p>Last Seen: {{ formatDateTime(device.lastSeenAt) }}</p>

      <h2>Telemetry mới nhất</h2>

      <div v-if="device.latestTelemetry">
        <p>Nhiệt độ: {{ device.latestTelemetry.temperature }}</p>

        <p>CPU: {{ device.latestTelemetry.cpuUsage }}</p>

        <p>RAM: {{ device.latestTelemetry.memoryUsage }}</p>

        <p>
          Thời gian: {{ formatDateTime(device.latestTelemetry.recordedAt) }}
        </p>
      </div>

      <p v-else>Chưa có telemetry.</p>

      <h2>Lịch sử telemetry</h2>

      <p v-if="pagination">Tổng số bản ghi: {{ pagination.total }}</p>

      <p v-if="telemetry.length === 0">Chưa có lịch sử telemetry.</p>

      <div v-for="item in telemetry" :key="item._id">
        <p>Nhiệt độ: {{ item.temperature }}</p>
        <p>CPU: {{ item.cpuUsage }}</p>
        <p>RAM: {{ item.memoryUsage }}</p>
        <p>Thời gian: {{ formatDateTime(item.recordedAt) }}</p>
      </div>
    </div>
  </section>
</template>
