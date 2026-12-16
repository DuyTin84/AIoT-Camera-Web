<script setup>
import DeviceStatusBadge from "./DeviceStatusBadge.vue";
import { formatDateTime } from "../../../utils/date.util.js";

defineProps({
  device: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <div class="info-card">
    <h2>Thông tin thiết bị</h2>

    <div class="info-grid">
      <div>
        <label>Mã camera</label>
        <p>{{ device.cameraCode }}</p>
      </div>

      <div>
        <label>Tên camera</label>
        <p>{{ device.name }}</p>
      </div>

      <div>
        <label>Vị trí</label>
        <p>{{ device.location || "--" }}</p>
      </div>

      <div>
        <label>Trạng thái</label>
        <p><DeviceStatusBadge :status="device.status" /></p>
      </div>

      <div>
        <label>Hoạt động gần nhất</label>
        <p>{{ formatDateTime(device.lastSeenAt) || "--" }}</p>
      </div>

      <div>
        <label>Mô tả</label>
        <p>{{ device.description || "--" }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.info-card {
  padding: 18px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.info-card h2 {
  font-size: 18px;
  margin-bottom: 5px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 20px;
}

label {
  color: #64748b;
  font-size: 14px;
}

p {
  font-weight: 500;
  overflow-wrap: anywhere; /* Cho phép ngắt dòng tự động */
}

@media (max-width: 600px) {
  .info-grid {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
}
</style>
