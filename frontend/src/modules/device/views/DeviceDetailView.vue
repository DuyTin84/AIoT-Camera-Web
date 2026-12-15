<script setup>
import { ref, watch } from "vue";

import { getDeviceDetail, getDeviceTelemetry } from "../services/device.api.js";

import { errorMessage } from "../../../services/api.js";

import DeviceInfo from "../components/DeviceInfo.vue";
import TelemetrySummary from "../components/TelemetrySummary.vue";
import TelemetryTable from "../components/TelemetryTable.vue";

import AppPagination from "../../../components/common/AppPagination.vue";

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
});

//Du lieu
const device = ref(null); //Lưu thông tin chi tiết của camera
const telemetry = ref([]); //Lưu thông tin telemetry của camera
const pagination = ref(null); //Lưu thông tin phân trang của telemetry

//Phan trang
const page = ref(1); //Trang hiện tại
const limit = ref(10); //Số bản ghi trên mỗi trang

//Trạng thái
const loadingDevice = ref(true); //Quản lý trạng thái tải dữ liệu chi tiết của camera
const loadingTelemetry = ref(true); //Quản lý trạng thái tải dữ liệu telemetry của camera

const deviceError = ref(""); //Lưu thông báo lỗi khi tải dữ liệu chi tiết của camera
const telemetryError = ref(""); //Lưu thông báo lỗi khi tải dữ liệu telemetry của camera

//Dung de kich hoat hoac lam moi du lieu
const refreshKey = ref(0); //Khi giá trị của refreshKey thay đổi, sẽ kích hoạt việc tải lại dữ liệu

//1. Lay thong tin chi tiet cua camera
async function fetchDevice(id, signal) {
  loadingDevice.value = true;
  deviceError.value = "";
  device.value = null; //Đặt lại giá trị của device khi bắt đầu tải dữ liệu mới

  try {
    const result = await getDeviceDetail(id, { signal });

    // const telemetryResult = await getDeviceTelemetry(id, 1, 20, { signal });

    if (signal.aborted) return; //Nếu request bị hủy, không cập nhật state

    device.value = result.data; //Cập nhật thông tin chi tiết của camera
  } catch (err) {
    if (!signal.aborted) {
      //Nếu request không bị hủy, cập nhật thông báo lỗi
      deviceError.value = errorMessage(err);
    }
  } finally {
    if (!signal.aborted) {
      //Chỉ cập nhật trạng thái loading nếu request không bị hủy
      loadingDevice.value = false;
    }
  }
}

//2. Lay lich su telemetry cua camera
async function fetchTelemetry(id, signal) {
  loadingTelemetry.value = true;
  telemetryError.value = "";
  telemetry.value = []; //Đặt lại giá trị của telemetry khi bắt đầu tải dữ liệu mới

  try {
    const result = await getDeviceTelemetry(id, page.value, limit.value, {
      signal,
    });

    if (signal.aborted) return; //Nếu request bị hủy, không cập nhật state

    telemetry.value = result.data; //Cập nhật thông tin telemetry của camera
    pagination.value = result.pagination; //Cập nhật thông tin phân trang
  } catch (err) {
    if (!signal.aborted) {
      //Nếu request không bị hủy, cập nhật thông báo lỗi
      telemetryError.value = errorMessage(err);
    }
  } finally {
    if (!signal.aborted) {
      //Chỉ cập nhật trạng thái loading nếu request không bị hủy
      loadingTelemetry.value = false;
    }
  }
}

//3. Thay doi trang
function handlePageChange(newPage) {
  page.value = newPage; //Cập nhật trang hiện tại
}

//4. Lam moi du lieu
function refreshData() {
  refreshKey.value++; //Khi giá trị của refreshKey thay đổi, sẽ kích hoạt việc tải lại dữ liệu
}

//5. Reset phan trang khi chuyen qua camera khac
watch(
  () => props.id,
  () => {
    page.value = 1; //Khi props.id thay đổi, đặt lại trang hiện tại về 1
    pagination.value = null; //Đặt lại thông tin phân trang
  },
  { flush: "sync" }, //Đảm bảo rằng việc đặt lại trang và phân trang diễn ra trước khi fetchTelemetry được gọi
);

//6. Theo doi ID camnera va yeu cau lam moi
watch(
  [() => props.id, refreshKey],
  ([id], oldValues, onCleanup) => {
    const controller = new AbortController(); //Tạo một controller để quản lý việc hủy request

    onCleanup(() => {
      controller.abort(); //Khi component bị hủy hoặc ID camera thay đổi, hủy request hiện tại
    });

    fetchDevice(id, controller.signal); //Gọi hàm fetchDevice với signal từ controller
  },
  { immediate: true },
);

//7. Theo doi phan trang va ID camera
watch(
  [() => props.id, page, limit, refreshKey],
  ([id], oldValues, onCleanup) => {
    const controller = new AbortController(); //Tạo một controller để quản lý việc hủy request

    onCleanup(() => {
      controller.abort(); //Khi component bị hủy hoặc ID camera thay đổi, hủy request hiện tại
    });

    fetchTelemetry(id, controller.signal); //Gọi hàm fetchTelemetry với signal từ controller
  },
  { immediate: true },
);
</script>

<template>
  <section class="device-detail">
    <RouterLink to="/devices">Quay lại danh sách</RouterLink>

    <div class="page-header">
      <h1>Chi tiết camera</h1>

      <button
        class="refresh-button"
        :disabled="loadingDevice || loadingTelemetry"
        @click="refreshData"
      >
        Làm mới
      </button>
    </div>

    <!-- Thông tin camera -->
    <div v-if="loadingDevice" class="state-box">
      Đang tải thông tin camera...
    </div>

    <div v-else-if="deviceError" class="state-box error-box">
      {{ deviceError }}
    </div>

    <template v-else-if="device">
      <DeviceInfo :device="device" />

      <TelemetrySummary :telemetry="device.latestTelemetry" />

      <!-- Lịch sử telemetry -->
      <section class="section-title">
        <h2>Lịch sử telemetry</h2>
        <div v-if="loadingTelemetry" class="state-box">
          Đang tải lịch sử telemetry...
        </div>

        <div v-else-if="telemetryError" class="state-box error-box">
          {{ telemetryError }}
        </div>

        <TelemetryTable v-else :telemetry="telemetry" />

        <AppPagination
          v-if="pagination && !telemetryError"
          :page="page"
          :total-pages="pagination.totalPages"
          :total="pagination.total"
          :disabled="loadingTelemetry"
          @change="handlePageChange"
        />
      </section>
    </template>
  </section>
</template>

<style scoped>
.device-detail {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.refresh-button {
  background: #2563eb;
  color: white;
  padding: 8px 18px;
  border: none;
  border-radius: 6px;
}

.refresh-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.section-title {
  font-size: 18px;
  margin-bottom: 16px;
}

.state-box {
  background: white;
  border: 1px solid #e2e8f0;
  padding: 24px;
  border-radius: 8px;
  text-align: center;
}

.error-box {
  color: #b91c1c;
}
</style>
