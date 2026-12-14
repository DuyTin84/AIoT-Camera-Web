<script setup>
import { formatDateTime } from "../../../utils/date.util.js";

defineProps({
  telemetry: {
    type: Array,
    default: () => [],
  },
});
</script>

<template>
  <div class="table-container">
    <table class="telemetry-table">
      <thead>
        <tr>
          <th>Thời gian ghi nhận</th>
          <th>Thời gian tiếp nhận</th>
          <th>Trạng thái ghi nhận</th>
          <th>Nhiệt độ</th>
          <th>CPU</th>
          <th>RAM</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in telemetry" :key="item._id">
          <td>{{ formatDateTime(item.recordedAt) }}</td>
          <td>{{ formatDateTime(item.receivedAt) }}</td>
          <td>{{ item.reportedStatus }}</td>
          <td>{{ item.temperature }} °C</td>
          <td>{{ item.cpuUsage }}%</td>
          <td>{{ item.memoryUsage }}%</td>
        </tr>

        <tr v-if="telemetry.length === 0">
          <td colspan="6" class="empty-message">Không có dữ liệu telemetry</td>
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

.telemetry-table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

th,
td {
  padding: 14px 16px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
  font-size: 14px;
}

th {
  background: #f8fafc;
  color: #475569;
}

tbody tr:hover {
  background: #f8fafc;
}

tbody tr:last-child td {
  border-bottom: none;
}

.empty-message {
  text-align: center;
  color: #64748b;
  padding: 24px;
}
</style>
