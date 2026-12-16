<script setup>
import { ref, computed, onMounted } from "vue";

import { getDevices } from "../services/device.api.js";
import { errorMessage } from "../../../services/api.js";

import AppStateBox from "../../../components/common/AppStateBox.vue";
import DeviceSummary from "../components/DeviceSummary.vue";
import DeviceFilter from "../components/DeviceFilter.vue";
import DeviceTable from "../components/DeviceTable.vue";

const devices = ref([]); //Lưu danh sách camera
const loading = ref(false); //Quản lý trạng thái tải dữ liệu
const error = ref(""); //Lưu thông báo lỗi nếu có

const keyword = ref(""); // Từ khóa tìm theo tên hoặc mã camera
const selectedStatus = ref("all"); // Trạng thái lọc: all | online | offline | unknown

const filteredDevices = computed(() => {
  const normalizedKeyword = keyword.value.trim().toLowerCase();

  return devices.value.filter((device) => {
    const matchesStatus =
      selectedStatus.value === "all" || device.status === selectedStatus.value;

    if (!matchesStatus) {
      //Nếu trạng thái của camera không khớp với trạng thái được chọn, loại bỏ camera khỏi danh sách
      return false;
    }

    if (!normalizedKeyword) {
      //Nếu không có từ khóa tìm kiếm, giữ lại tất cả các camera phù hợp với trạng thái
      return true;
    }

    const name = (device.name || "").toLowerCase();
    const cameraCode = (device.cameraCode || "").toLowerCase();

    return (
      name.includes(normalizedKeyword) || cameraCode.includes(normalizedKeyword) //Nếu tên hoặc mã camera chứa từ khóa tìm kiếm, giữ lại camera trong danh sách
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

    devices.value = result.data || []; //Truy cập hoặc cập nhật giá trị của ref trong JavaScript
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    //Luôn kết thúc trạng thái Loading dù thành công hay thất bại
    loading.value = false;
  }
}

onMounted(() => {
  //Khi component được gắn vào DOM, gọi hàm fetchDevices để tải danh sách camera từ API
  fetchDevices();
});
</script>

<template>
  <section class="device-page">
    <div class="page-header">
      <div>
        <h1>Danh sách camera</h1>

        <!-- <p>Giám sát trạng thái hoạt động của thiết bị</p> -->
      </div>

      <button class="refresh-button" :disabled="loading" @click="fetchDevices">
        {{ loading ? "Đang tải..." : "Làm mới" }}
      </button>
    </div>

    <!--Loading-->
    <AppStateBox
      v-if="loading"
      type="loading"
      title="Đang tải danh sách camera..."
      message="Vui lòng chờ trong giây lát."
    />

    <!--Error-->
    <AppStateBox
      v-else-if="error"
      type="error"
      title="Lỗi khi tải danh sách camera"
      :message="error"
      action-text="Thử lại"
      @action="fetchDevices"
    />

    <!--Dữ liệu-->
    <template v-else>
      <DeviceSummary :devices="devices" />

      <!-- Empty state: DB chưa có dữ liệu -->
      <AppStateBox
        v-if="devices.length === 0"
        type="empty"
        title="Chưa có camera nào"
        message="Hiện tại chưa có camera nào được thêm vào hệ thống."
        action-text="Tải lại"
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

        <!-- Empty state: Không có dữ liệu sau khi lọc -->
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
    </template>
  </section>
</template>

<style scoped>
.device-page {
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
  padding: 8px 18px;
  color: white;
  background: #2563eb;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.refresh-button:hover {
  background: #1d4ed8;
}

.refresh-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
