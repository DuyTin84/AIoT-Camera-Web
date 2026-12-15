<script setup>
import { computed } from "vue";

const props = defineProps({
  keyword: {
    type: String,
    default: "",
  },
  status: {
    type: String,
    default: "all",
  },
  totalcount: {
    type: Number,
    default: 0,
  },
  filteredCount: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(["update:keyword", "update:status", "reset"]);

const statusOptions = [
  {
    value: "all",
    label: "Tất cả trạng thái",
  },
  {
    value: "online",
    label: "Online",
  },
  {
    value: "offline",
    label: "Offline",
  },
  {
    value: "unknown",
    label: "Unknown",
  },
];

const hasActiveFilters = computed(() => {
  return props.keyword !== "" || props.status !== "all";
});

function handleKeywordInput(event) {
  emit("update:keyword", event.target.value);
}

function handleStatusChange(event) {
  emit("update:status", event.target.value);
}

function handleReset() {
  emit("reset");
}
</script>

<template>
  <div class="device-filter">
    <div class="device-filter__controls">
      <div class="device-filter__field device-filter__field--search">
        <label class="device-filter__label" for="device-search"
          >Tìm kiếm:</label
        >
        <input
          id="device-search"
          type="text"
          class="device-filter__input"
          :value="keyword"
          @input="handleKeywordInput"
          placeholder="Nhập tên hoặc mã camera (VD: CAMERATEST001)..."
        />
      </div>

      <div class="device-filter__field device-filter__field--status">
        <label class="device-filter__label" for="device-status"
          >Trạng thái</label
        >
        <select
          id="device-status"
          class="device-filter__select"
          :value="status"
          @change="handleStatusChange"
        >
          <option
            v-for="option in statusOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>
      </div>

      <div class="device-filter__actions">
        <button
          class="device-filter__reset-btn"
          :disabled="!hasActiveFilters"
          @click="handleReset"
        >
          Xóa bộ lọc
        </button>
      </div>
    </div>

    <p v-if="totalcount > 0" class="device-filter__meta">
      Hiển thị <strong>{{ filteredCount }}</strong> /
      <strong>{{ totalcount }}</strong> camera
    </p>
  </div>
</template>

<style scoped>
.device-filter {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
}

.device-filter__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-end;
}

.device-filter__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.device-filter__field--search {
  flex: 1 1 260px; /*Duoc gian ra co lai */
}

.device-filter__field--status {
  flex: 0 1 200px; /*Khong duoc gian ra, duoc co lai */
}

.device-filter__label {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
}

.device-filter__input,
.device-filter__select {
  height: 38px;
  padding: 0 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  color: #0f172a;
  background: white;
}

.device-filter__input:focus,
.device-filter__select:focus {
  outline: none;
  border-color: #2563eb;
}

.device-filter__reset-btn {
  height: 38px;
  padding: 0 14px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #f8fafc;
  color: #334155;
  font-size: 14px;
  cursor: pointer;
}

.device-filter__reset-btn:hover:not(:disabled) {
  background: #f1f5f9;
}

.device-filter__reset-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.device-filter__meta {
  margin: 12px 0 0;
  font-size: 13px;
  color: #64748b;
}
</style>
