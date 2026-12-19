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
  <a-card title="Thông tin thiết bị" size="small" class="info-card">
    <a-descriptions
      bordered
      size="small"
      layout="horizontal"
      :column="1"
      :label-style="{ width: '145px', whiteSpace: 'nowrap' }"
    >
      <a-descriptions-item label="Mã camera">
        <strong>{{ device.cameraCode }}</strong>
      </a-descriptions-item>

      <a-descriptions-item label="Trạng thái">
        <DeviceStatusBadge :status="device.status" />
      </a-descriptions-item>

      <a-descriptions-item label="Hoạt động gần nhất">
        {{ formatDateTime(device.lastSeenAt) }}
      </a-descriptions-item>
    </a-descriptions>
  </a-card>
</template>

<style scoped>
.info-card {
  height: 100%;
}
</style>
