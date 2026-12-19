<script setup>
import DeviceStatusBadge from "./DeviceStatusBadge.vue";
import { formatDateTime } from "../../../utils/date.util.js";

defineProps({
  telemetry: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const columns = [
  { title: "Thời gian ghi nhận", dataIndex: "recordedAt", key: "recordedAt" },
  { title: "Thời gian tiếp nhận", dataIndex: "receivedAt", key: "receivedAt" },
  {
    title: "Trạng thái ghi nhận",
    dataIndex: "reportedStatus",
    key: "reportedStatus",
    width: 150,
  },
  {
    title: "Nhiệt độ",
    dataIndex: "temperature",
    key: "temperature",
    width: 110,
  },
  { title: "CPU", dataIndex: "cpuUsage", key: "cpuUsage", width: 90 },
  { title: "RAM", dataIndex: "memoryUsage", key: "memoryUsage", width: 90 },
];
</script>

<template>
  <a-table
    size="small"
    :columns="columns"
    :data-source="telemetry"
    :loading="loading"
    row-key="_id"
    :pagination="false"
    :scroll="{ x: 'max-content' }"
  >
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'recordedAt'">
        {{ formatDateTime(record.recordedAt) }}
      </template>

      <template v-else-if="column.key === 'receivedAt'">
        {{ formatDateTime(record.receivedAt) }}
      </template>

      <template v-else-if="column.key === 'reportedStatus'">
        <DeviceStatusBadge :status="record.reportedStatus" />
      </template>

      <template v-else-if="column.key === 'temperature'">
        {{ record.temperature }} °C
      </template>

      <template v-else-if="column.key === 'cpuUsage'">
        {{ record.cpuUsage }}%
      </template>

      <template v-else-if="column.key === 'memoryUsage'">
        {{ record.memoryUsage }}%
      </template>
    </template>
  </a-table>
</template>
