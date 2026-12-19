<script setup>
import DeviceStatusBadge from "./DeviceStatusBadge.vue";
import { formatDateTime } from "../../../utils/date.util.js";

defineProps({
  devices: {
    type: Array,
    default: () => [],
  },
});

const columns = [
  { title: "STT", key: "index", width: 70 },
  { title: "Mã camera", dataIndex: "cameraCode", key: "cameraCode" },
  { title: "Trạng thái", dataIndex: "status", key: "status", width: 140 },
  { title: "Hoạt động gần nhất", dataIndex: "lastSeenAt", key: "lastSeenAt" },
  { title: "Thao tác", key: "actions", width: 140 },
];
</script>

<template>
  <a-card :body-style="{ padding: 0 }" class="table-card">
    <a-table
      :columns="columns"
      :data-source="devices"
      row-key="_id"
      :pagination="false"
      :scroll="{ x: 'max-content' }"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>

        <template v-else-if="column.key === 'cameraCode'">
          <strong>{{ record.cameraCode }}</strong>
        </template>

        <template v-else-if="column.key === 'status'">
          <DeviceStatusBadge :status="record.status" />
        </template>

        <template v-else-if="column.key === 'lastSeenAt'">
          {{ formatDateTime(record.lastSeenAt) }}
        </template>

        <template v-else-if="column.key === 'actions'">
          <RouterLink
            :to="{ name: 'device-detail', params: { id: record._id } }"
            class="detail-link"
          >
            Xem chi tiết
          </RouterLink>
        </template>
      </template>
    </a-table>
  </a-card>
</template>

<style scoped>
.table-card {
  overflow: hidden;
}

.detail-link {
  font-weight: 500;
}
</style>
