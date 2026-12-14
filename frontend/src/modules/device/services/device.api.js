import api from "../../../services/api.js";

//1. Lay danh sach camera
export async function getDevices() {
  const response = await api.get("/devices");

  return response.data;
}

//2. Lay thong tin chi tiet camera
export async function getDeviceDetail(id, config = {}) {
  //config = {} cho phép truyền thêm tùy chọn của Axios khi cần (ví dụ signal để hủy request khi chuyển trang)
  const response = await api.get(`/devices/${id}`, config);

  return response.data;
}

//3. Lay lich su telemetry
export async function getDeviceTelemetry(
  id,
  page = 1,
  limit = 20,
  config = {},
) {
  const response = await api.get(`/devices/${id}/telemetry`, {
    ...config,
    params: {
      page,
      limit,
    },
  });

  return response.data;
}
