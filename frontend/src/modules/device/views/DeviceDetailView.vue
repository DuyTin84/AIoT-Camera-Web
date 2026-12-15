<script setup>
import { ref, watch } from "vue";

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
const deviceRefreshKey = ref(0);
const telemetryRefreshKey = ref(0);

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

// 4. Làm mới toàn bộ hoặc thử lại từng phần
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
  [() => props.id, deviceRefreshKey],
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
  [() => props.id, page, limit, telemetryRefreshKey],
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
    <RouterLink to="/devices" class="back-link">Quay lại danh sách</RouterLink>

    <div class="page-header">
      <h1>Chi tiết camera</h1>

      <button
        class="refresh-button"
        :disabled="loadingDevice || loadingTelemetry"
        @click="refreshData"
      >
        {{ loadingDevice || loadingTelemetry ? "Đang tải..." : "Làm mới" }}
      </button>
    </div>

    <!-- Thông tin camera -->
    <AppStateBox
      v-if="loadingDevice"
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
      <DeviceInfo :device="device" />

      <TelemetrySummary :telemetry="device.latestTelemetry" />

      <!-- Lịch sử telemetry -->
      <section class="telemetry-section">
        <h2>Lịch sử telemetry</h2>

        <AppStateBox
          v-if="loadingTelemetry"
          type="loading"
          title="Đang tải lịch sử telemetry..."
          message="Vui lòng chờ trong giây lát."
        />

        <AppStateBox
          v-else-if="telemetryError"
          type="error"
          title="Lỗi khi tải lịch sử telemetry"
          :message="telemetryError"
          action-text="Thử lại"
          :action-disabled="loadingTelemetry"
          @action="retryTelemetry"
        />

        <AppStateBox
          v-else-if="telemetry.length === 0"
          type="empty"
          title="Chưa có dữ liệu telemetry"
          message="Camera này chưa gửi bất kỳ dữ liệu telemetry nào."
          action-text="Tải lại"
          @action="retryTelemetry"
        />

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
  gap: 15px;
}

.back-link {
  width: fit-content;
  color: #2563eb;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
}

.back-link:hover {
  text-decoration: underline;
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
  cursor: pointer;
}

.refresh-button:hover:not(:disabled) {
  background: #1d4ed8;
}

.refresh-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.telemetry-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.telemetry-section h2 {
  margin: 0;
  font-size: 18px;
}
</style>
