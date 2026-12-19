<script setup>
import { computed } from "vue";

const props = defineProps({
  status: {
    type: String,
    default: "unknown",
  },
});

const statusMap = {
  online: {
    label: "Online",
    className: "online",
  },
  offline: {
    label: "Offline",
    className: "offline",
  },
  unknown: {
    label: "Unknown",
    className: "unknown",
  },
};

const currentStatus = computed(() => {
  return statusMap[props.status] || statusMap.unknown;
});
</script>

<template>
  <span class="status-badge" :class="currentStatus.className">
    <span class="status-dot"></span>
    {{ currentStatus.label }}
  </span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: currentColor;
}

.online {
  background: #dcfce7;
  color: #15803d;
}

.offline {
  background: #fee2e2;
  color: #b91c1c;
}

.unknown {
  background: #f1f5f9;
  color: #64748b;
}
</style>
