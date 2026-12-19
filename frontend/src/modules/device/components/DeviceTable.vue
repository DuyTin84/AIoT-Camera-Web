<script setup>
import DeviceStatusBadge from "./DeviceStatusBadge.vue";

import { formatDateTime } from "../../../utils/date.util.js";

defineProps({
  devices: {
    type: Array,
    default: () => [],
  },
});
</script>

<template>
  <div class="table-container">
    <table class="device-table">
      <thead>
        <tr>
          <th>STT</th>
          <th>Mã camera</th>
          <!-- <th>Tên camera</th>
          <th>Vị trí</th> -->
          <th>Trạng thái</th>
          <th>Hoạt động gần nhất</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(device, index) in devices" :key="device._id">
          <td>{{ index + 1 }}</td>
          <td>{{ device.cameraCode }}</td>
          <!-- <td>{{ device.name }}</td>
          <td>{{ device.location || "--" }}</td> -->
          <td>
            <DeviceStatusBadge :status="device.status" />
          </td>
          <td>{{ formatDateTime(device.lastSeenAt) }}</td>
          <td>
            <RouterLink
              :to="{ name: 'device-detail', params: { id: device._id } }"
              class="detail-link"
              >Xem chi tiết</RouterLink
            >
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-container {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow-x: auto;
}

.device-table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

.device-table th,
.device-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
  font-size: 14px;
}

.device-table th {
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
}

.device-table tbody tr:last-child td {
  border-bottom: none;
}

.detail-link {
  color: #2563eb;
  text-decoration: none;
  font-weight: 500;
}

.detail-link:hover {
  text-decoration: underline;
}
</style>
