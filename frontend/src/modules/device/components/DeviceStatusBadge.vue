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
    tagColor: "success",
    badgeStatus: "success",
  },
  offline: {
    label: "Offline",
    tagColor: "error",
    badgeStatus: "error",
  },
  unknown: {
    label: "Unknown",
    tagColor: "default",
    badgeStatus: "default",
  },
};

const currentStatus = computed(() => {
  return statusMap[props.status] || statusMap.unknown;
});
</script>

<template>
  <a-tag :color="currentStatus.tagColor" class="status-tag">
    <a-badge :status="currentStatus.badgeStatus" />
    <span>{{ currentStatus.label }}</span>
  </a-tag>
</template>

<style scoped>
.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-inline-end: 0;
  border-radius: 999px;
  padding: 2px 10px;
  font-weight: 500;
}
</style>
