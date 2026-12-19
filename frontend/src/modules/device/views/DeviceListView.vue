<script setup>
import { ref, computed, onMounted } from "vue";
import { ReloadOutlined } from "@ant-design/icons-vue";

import { getDevices } from "../services/device.api.js";
import { errorMessage } from "../../../services/api.js";

import AppStateBox from "../../../components/common/AppStateBox.vue";
import DeviceSummary from "../components/DeviceSummary.vue";
import DeviceFilter from "../components/DeviceFilter.vue";
import DeviceTable from "../components/DeviceTable.vue";

const devices = ref([]);
const loading = ref(true);
const hasLoaded = ref(false);
const error = ref("");

const keyword = ref("");
const selectedStatus = ref("all");

const filteredDevices = computed(() => {
  const normalizedKeyword = keyword.value.trim().toLowerCase();

  return devices.value.filter((device) => {
    const matchesStatus =
      selectedStatus.value === "all" || device.status === selectedStatus.value;

    if (!matchesStatus) {
      return false;
    }

    if (!normalizedKeyword) {
      return true;
    }

    const name = (device.name || "").toLowerCase();
    const cameraCode = (device.cameraCode || "").toLowerCase();

    return (
      name.includes(normalizedKeyword) || cameraCode.includes(normalizedKeyword)
    );
  });
});

function resetFilters() {
  keyword.value = "";
  selectedStatus.value = "all";
}

async function fetchDevices() {
  loading.value = true;
  error.value = "";

  try {
    const result = await getDevices();
    devices.value = result.data || [];
    hasLoaded.value = true;
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchDevices();
});
</script>

<template>
  <section class="device-page">
    <div class="page-header">
      <h1>Danh sách camera</h1>

      <a-button type="primary" :loading="loading" @click="fetchDevices">
        <template #icon><ReloadOutlined /></template>
        Làm mới
      </a-button>
    </div>

    <!-- Chỉ hiện StateBox full ở lần tải đầu tiên -->
    <AppStateBox
      v-if="loading && !hasLoaded"
      type="loading"
      title="Đang tải danh sách camera..."
      message="Vui lòng chờ trong giây lát."
    />

    <AppStateBox
      v-else-if="error"
      type="error"
      title="Lỗi khi tải danh sách camera"
      :message="error"
      action-text="Thử lại"
      @action="fetchDevices"
    />

    <a-spin v-else :spinning="loading">
      <div class="device-content">
        <DeviceSummary :devices="devices" />

        <AppStateBox
          v-if="devices.length === 0"
          type="empty"
          title="Chưa có camera nào"
          message="Hiện tại chưa có camera nào được thêm vào hệ thống."
          action-text="Tải lại"
          :action-disabled="loading"
          @action="fetchDevices"
        />

        <template v-else>
          <DeviceFilter
            v-model:keyword="keyword"
            v-model:status="selectedStatus"
            :total-count="devices.length"
            :filtered-count="filteredDevices.length"
            @reset="resetFilters"
          />

          <AppStateBox
            v-if="filteredDevices.length === 0"
            type="empty"
            title="Không tìm thấy camera"
            message="Không có camera nào phù hợp với bộ lọc hiện tại."
            action-text="Xóa bộ lọc"
            @action="resetFilters"
          />
          <DeviceTable v-else :devices="filteredDevices" />
        </template>
      </div>
    </a-spin>
  </section>
</template>

<style scoped>
.device-page,
.device-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
