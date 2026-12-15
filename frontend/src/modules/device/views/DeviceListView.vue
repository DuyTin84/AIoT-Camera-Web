<script setup>
import { ref, computed, onMounted } from "vue";

import { getDevices } from "../services/device.api.js";
import { errorMessage } from "../../../services/api.js";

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
    <div v-if="loading" class="state-box">Đang tải dữ liệu...</div>

    <!--Error-->
    <div v-else-if="error" class="state-box error-box">{{ error }}</div>

    <!--Dữ liệu-->
    <template v-else>
      <DeviceSummary :devices="devices" />
      <div v-if="devices.length === 0" class="state-box">
        Không có camera nào.
      </div>

      <template v-else>
        <DeviceFilter
          v-model:keyword="keyword"
          v-model:status="selectedStatus"
          :total-count="devices.length"
          :filtered-count="filteredDevices.length"
          @reset="resetFilters"
        />

        <div
          v-if="filteredDevices.length === 0"
          class="state-box empty-filter-box"
        >
          <p>Không có camera nào phù hợp với bộ lọc.</p>

          <button
            type="button"
            class="clear-filter-button"
            @click="resetFilters"
          >
            Xóa bộ lọc
          </button>
        </div>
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

.page-header p {
  color: #64748b;
  font-size: 14px;
}

.refresh-button {
  padding: 8px 18px;
  color: white;
  background: #2563eb;
  border: none;
  border-radius: 6px;
}

.refresh-button:hover {
  background: #1d4ed8;
}

.refresh-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.state-box {
  padding: 32px;
  text-align: center;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.error-box {
  color: #b91c1c;
}

.empty-filter-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #475569;
}

.empty-filter-box p {
  margin: 0;
}

.clear-filter-button {
  padding: 8px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #f8fafc;
  color: #334155;
  font-size: 14px;
  cursor: pointer;
}

.clear-filter-button:hover {
  background: #f1f5f9;
}
</style>
