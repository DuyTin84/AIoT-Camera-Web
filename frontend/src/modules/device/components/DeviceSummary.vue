<script setup>
import { computed } from "vue";

const props = defineProps({
  devices: {
    type: Array,
    default: () => [],
  },
});

const summary = computed(() => {
  const total = props.devices.length;
  const online = props.devices.filter(
    (device) => device.status === "online",
  ).length;

  const offline = props.devices.filter(
    (device) => device.status === "offline",
  ).length;

  return {
    total,
    online,
    offline,
    unknown: total - online - offline,
  };
});
</script>

<template>
  <div class="summary-grid">
    <div class="summary-card">
      <p>Tổng camera</p>
      <h2 class="total">{{ summary.total }}</h2>
    </div>

    <div class="summary-card">
      <p>Online</p>
      <h2 class="online">{{ summary.online }}</h2>
    </div>

    <div class="summary-card">
      <p>Offline</p>
      <h2 class="offline">{{ summary.offline }}</h2>
    </div>

    <div class="summary-card">
      <p>Unknown</p>
      <h2 class="unknown">{{ summary.unknown }}</h2>
    </div>
  </div>
</template>

<style scoped>
.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.summary-card {
  background: white;
  padding: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.summary-card p {
  color: #64748b;
  font-size: 14px;
}

.summary-card h2 {
  font-size: 30px;
  margin-top: 8px;
}

.total {
  color: #2563eb;
}

.online {
  color: #15803d;
}

.offline {
  color: #b91c1c;
}

.unknown {
  color: #64748b;
}

@media (max-width: 900px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
