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

const statItems = computed(() => [
  {
    key: "total",
    title: "Tổng camera",
    value: summary.value.total,
    color: "#2563eb",
  },
  {
    key: "online",
    title: "Online",
    value: summary.value.online,
    color: "#15803d",
  },
  {
    key: "offline",
    title: "Offline",
    value: summary.value.offline,
    color: "#b91c1c",
  },
  {
    key: "unknown",
    title: "Unknown",
    value: summary.value.unknown,
    color: "#64748b",
  },
]);
</script>

<template>
  <a-row :gutter="[16, 16]">
    <a-col v-for="item in statItems" :key="item.key" :xs="12" :md="6">
      <a-card size="small" :body-style="{ padding: '16px 20px' }">
        <a-statistic
          :title="item.title"
          :value="item.value"
          :value-style="{
            color: item.color,
            fontWeight: 700,
            fontSize: '28px',
          }"
        />
      </a-card>
    </a-col>
  </a-row>
</template>
