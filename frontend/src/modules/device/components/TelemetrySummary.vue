<script setup>
import { formatDateTime } from "../../../utils/date.util.js";

defineProps({
  telemetry: {
    type: Object,
    // required: true,
    default: null,
  },
});
</script>

<template>
  <section>
    <h2>Telemetry mới nhất</h2>

    <div v-if="telemetry">
      <p class="recorded-time">
        Ghi nhận: {{ formatDateTime(telemetry.recordedAt) }}
      </p>

      <div class="telemetry-grid">
        <div class="telemetry-card">
          <p>Nhiệt độ</p>

          <h3 class="temperature">{{ telemetry.temperature }} °C</h3>
        </div>

        <div class="telemetry-card">
          <p>CPU Usage</p>
          <h3 class="cpu">{{ telemetry.cpuUsage }}%</h3>

          <progress
            :value="telemetry.cpuUsage"
            max="100"
            class="cpu-progress"
          ></progress>
        </div>
        <div class="telemetry-card">
          <p>Memory Usage</p>
          <h3 class="memory">{{ telemetry.memoryUsage }}%</h3>

          <progress
            :value="telemetry.memoryUsage"
            max="100"
            class="memory-progress"
          ></progress>
        </div>
      </div>
    </div>

    <div v-else class="empty-box">
      <p>Chưa có telemetry.</p>
    </div>
  </section>
</template>

<style scoped>
h2 {
  font-size: 18px;
  margin-bottom: 12px;
}

.recorded-time {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 12px;
}

.telemetry-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.telemetry-card,
.empty-box {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 15px;
}

.telemetry-card p {
  color: #64748b;
}

.telemetry-card h3 {
  font-size: 25px;
  margin: 0px 0;
}

.temperature {
  color: #ea580c;
}

.cpu {
  color: #2563eb;
}

.memory {
  color: #7c3aed;
}

progress {
  width: 100%;
  height: 10px;
}

.cpu-progress {
  accent-color: #2563eb;
}

.memory-progress {
  accent-color: #7c3aed;
}

@media (max-width: 600px) {
  .telemetry-grid {
    grid-template-columns: 1fr;
  }
}
</style>
