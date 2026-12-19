<script setup>
import { ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  ArrowLeftOutlined,
  ReloadOutlined,
  LeftOutlined,
} from "@ant-design/icons-vue";

import { getDeviceDetail, getDeviceTelemetry } from "../services/device.api.js";
import { errorMessage } from "../../../services/api.js";

import DeviceInfo from "../components/DeviceInfo.vue";
import TelemetrySummary from "../components/TelemetrySummary.vue";
import TelemetryTable from "../components/TelemetryTable.vue";

import AppPagination from "../../../components/common/AppPagination.vue";
import AppStateBox from "../../../components/common/AppStateBox.vue";

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
});

const router = useRouter();

// Dữ liệu
const device = ref(null);
const telemetry = ref([]);
const pagination = ref(null);

// Phân trang
const page = ref(1);
const limit = ref(10);

// Trạng thái
const loadingDevice = ref(true);
const loadingTelemetry = ref(true);
const deviceError = ref("");
const telemetryError = ref("");

// Dùng để kích hoạt làm mới dữ liệu
const deviceRefreshKey = ref(0);
const telemetryRefreshKey = ref(0);

async function fetchDevice(id, signal) {
  loadingDevice.value = true;
  deviceError.value = "";

  try {
    const result = await getDeviceDetail(id, { signal });
    if (signal.aborted) return;
    device.value = result.data;
  } catch (err) {
    if (!signal.aborted) {
      deviceError.value = errorMessage(err);
    }
  } finally {
    if (!signal.aborted) {
      loadingDevice.value = false;
    }
  }
}

async function fetchTelemetry(id, signal) {
  loadingTelemetry.value = true;
  telemetryError.value = "";

  try {
    const result = await getDeviceTelemetry(id, page.value, limit.value, {
      signal,
    });
    if (signal.aborted) return;
    telemetry.value = result.data;
    pagination.value = result.pagination;
  } catch (err) {
    if (!signal.aborted) {
      telemetryError.value = errorMessage(err);
    }
  } finally {
    if (!signal.aborted) {
      loadingTelemetry.value = false;
    }
  }
}

function handlePageChange(newPage) {
  page.value = newPage;
}

function retryDevice() {
  deviceRefreshKey.value++;
}

function retryTelemetry() {
  telemetryRefreshKey.value++;
}

function refreshData() {
  deviceRefreshKey.value++;
  telemetryRefreshKey.value++;
}

// Chỉ reset toàn bộ state khi chuyển sang camera khác
watch(
  () => props.id,
  () => {
    device.value = null;
    telemetry.value = [];
    page.value = 1;
    pagination.value = null;
    deviceError.value = "";
    telemetryError.value = "";
  },
  { flush: "sync" },
);

watch(
  [() => props.id, deviceRefreshKey],
  ([id], oldValues, onCleanup) => {
    const controller = new AbortController();
    onCleanup(() => {
      controller.abort();
    });
    fetchDevice(id, controller.signal);
  },
  { immediate: true },
);

watch(
  [() => props.id, page, limit, telemetryRefreshKey],
  ([id], oldValues, onCleanup) => {
    const controller = new AbortController();
    onCleanup(() => {
      controller.abort();
    });
    fetchTelemetry(id, controller.signal);
  },
  { immediate: true },
);
</script>

<template>
  <section class="device-detail">
    <div class="page-header">
      <div class="header-left">
        <a-button @click="router.push('/devices')">
          <template #icon><LeftOutlined /></template>
        </a-button>
        <h1>Chi tiết camera</h1>
      </div>

      <a-button
        type="primary"
        :loading="loadingDevice || loadingTelemetry"
        @click="refreshData"
      >
        <template #icon><ReloadOutlined /></template>
        Làm mới
      </a-button>
    </div>

    <!-- Chỉ hiện StateBox full khi tải lần đầu (chưa có device) -->
    <AppStateBox
      v-if="loadingDevice && !device"
      type="loading"
      title="Đang tải thông tin camera..."
      message="Vui lòng chờ trong giây lát."
    />

    <AppStateBox
      v-else-if="deviceError"
      type="error"
      title="Lỗi khi tải thông tin camera"
      :message="deviceError"
      action-text="Thử lại"
      @action="refreshData"
    />

    <template v-else-if="device">
      <!-- Gộp Thông tin thiết bị + Telemetry mới nhất trên cùng 1 hàng -->
      <a-spin :spinning="loadingDevice">
        <a-row :gutter="[12, 12]">
          <a-col :xs="24" :lg="10" :xl="9">
            <DeviceInfo :device="device" />
          </a-col>

          <a-col :xs="24" :lg="14" :xl="15">
            <TelemetrySummary :telemetry="device.latestTelemetry" />
          </a-col>
        </a-row>
      </a-spin>

      <!-- Lịch sử telemetry -->
      <AppStateBox
        v-if="telemetryError"
        type="error"
        title="Lỗi khi tải lịch sử telemetry"
        :message="telemetryError"
        action-text="Thử lại"
        :action-disabled="loadingTelemetry"
        @action="retryTelemetry"
      />

      <AppStateBox
        v-else-if="!loadingTelemetry && telemetry.length === 0"
        type="empty"
        title="Chưa có dữ liệu telemetry"
        message="Camera này chưa gửi bất kỳ dữ liệu telemetry nào."
        action-text="Tải lại"
        @action="retryTelemetry"
      />

      <a-card
        v-else
        title="Lịch sử telemetry"
        :body-style="{ padding: 0 }"
        class="history-card"
      >
        <TelemetryTable :telemetry="telemetry" :loading="loadingTelemetry" />

        <div v-if="pagination" class="table-pagination">
          <AppPagination
            :page="page"
            :page-size="limit"
            :total-pages="pagination.totalPages"
            :total="pagination.total"
            :disabled="loadingTelemetry"
            @change="handlePageChange"
          />
        </div>
      </a-card>
    </template>

    <AppStateBox
      v-else
      type="empty"
      title="Không tìm thấy camera"
      message="Camera này không tồn tại hoặc đã bị xóa."
      action-text="Thử lại"
      @action="retryDevice"
    />
  </section>
</template>

<style scoped>
.device-detail {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 5px;
}

.history-card {
  overflow: hidden;
}

.table-pagination {
  padding: 0 16px;
  border-top: 1px solid #f0f0f0;
}
</style>
