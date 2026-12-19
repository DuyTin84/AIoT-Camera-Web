<script setup>
import { formatDateTime } from "../../../utils/date.util.js";

defineProps({
  telemetry: {
    type: Object,
    default: null,
  },
});

function getProgressColor(value, defaultColor) {
  const num = Number(value) || 0;
  if (num >= 80) return "#dc2626";
  return defaultColor;
}
</script>

<template>
  <a-card title="Telemetry mới nhất" size="small" class="summary-card">
    <template v-if="telemetry" #extra>
      <a-typography-text type="secondary" style="font-size: 12px">
        Ghi nhận: {{ formatDateTime(telemetry.recordedAt) }}
      </a-typography-text>
    </template>

    <a-row v-if="telemetry" :gutter="[12, 12]">
      <a-col :xs="24" :sm="8">
        <div class="metric-box">
          <a-statistic
            title="Nhiệt độ"
            :value="telemetry.temperature ?? '--'"
            :suffix="telemetry.temperature != null ? '°C' : ''"
            :value-style="{
              color: '#ea580c',
              fontWeight: 700,
              fontSize: '22px',
            }"
          />
        </div>
      </a-col>

      <a-col :xs="24" :sm="8">
        <div class="metric-box">
          <a-statistic
            title="CPU Usage"
            :value="telemetry.cpuUsage ?? 0"
            suffix="%"
            :value-style="{
              color: '#2563eb',
              fontWeight: 700,
              fontSize: '22px',
            }"
          />
          <a-progress
            :percent="Number(telemetry.cpuUsage) || 0"
            :show-info="false"
            size="small"
            :stroke-color="getProgressColor(telemetry.cpuUsage, '#2563eb')"
          />
        </div>
      </a-col>

      <a-col :xs="24" :sm="8">
        <div class="metric-box">
          <a-statistic
            title="Memory Usage"
            :value="telemetry.memoryUsage ?? 0"
            suffix="%"
            :value-style="{
              color: '#7c3aed',
              fontWeight: 700,
              fontSize: '22px',
            }"
          />
          <a-progress
            :percent="Number(telemetry.memoryUsage) || 0"
            :show-info="false"
            size="small"
            :stroke-color="getProgressColor(telemetry.memoryUsage, '#7c3aed')"
          />
        </div>
      </a-col>
    </a-row>

    <a-empty v-else description="Chưa có dữ liệu telemetry" />
  </a-card>
</template>

<style scoped>
.summary-card {
  height: 100%;
}

.metric-box {
  padding: 10px 14px;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  background: #fafafa;
  height: 100%;
}
</style>
