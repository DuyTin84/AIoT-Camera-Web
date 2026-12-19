<script setup>
import { computed } from "vue";
import { SearchOutlined } from "@ant-design/icons-vue";

const props = defineProps({
  keyword: {
    type: String,
    default: "",
  },
  status: {
    type: String,
    default: "all",
  },
  totalCount: {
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
  { value: "all", label: "Tất cả trạng thái" },
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
  { value: "unknown", label: "Unknown" },
];

const hasActiveFilters = computed(() => {
  return props.keyword !== "" || props.status !== "all";
});

function handleKeywordChange(value) {
  emit("update:keyword", value ?? "");
}

function handleStatusChange(value) {
  emit("update:status", value);
}

function handleReset() {
  emit("reset");
}
</script>

<template>
  <a-card size="small" :body-style="{ padding: '16px' }">
    <div class="device-filter__controls">
      <div class="device-filter__field device-filter__field--search">
        <label class="device-filter__label" for="device-search">Tìm kiếm</label>
        <a-input
          id="device-search"
          :value="keyword"
          allow-clear
          placeholder="Nhập tên hoặc mã (VD: CAMERATEST001)..."
          @update:value="handleKeywordChange"
        >
          <template #prefix>
            <SearchOutlined style="color: #94a3b8" />
          </template>
        </a-input>
      </div>

      <div class="device-filter__field device-filter__field--status">
        <label class="device-filter__label" for="device-status"
          >Trạng thái</label
        >
        <a-select
          id="device-status"
          :value="status"
          :options="statusOptions"
          style="width: 100%"
          @change="handleStatusChange"
        />
      </div>

      <div class="device-filter__actions">
        <a-button :disabled="!hasActiveFilters" @click="handleReset">
          Xóa bộ lọc
        </a-button>
      </div>
    </div>

    <div v-if="totalCount > 0" class="device-filter__meta">
      <a-typography-text type="secondary">
        Hiển thị <strong>{{ filteredCount }}</strong> /
        <strong>{{ totalCount }}</strong> camera
      </a-typography-text>
    </div>
  </a-card>
</template>

<style scoped>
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
  flex: 1 1 260px;
}

.device-filter__field--status {
  flex: 0 1 200px;
}

.device-filter__label {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
}

.device-filter__meta {
  margin-top: 12px;
  font-size: 13px;
}
</style>
