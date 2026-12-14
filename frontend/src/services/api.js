import axios from "axios";

//Khoi tao axios instance
const api = axios.create({
  baseURL: "/api", // Base URL cho tất cả các request
  timeout: 10000, // Thời gian chờ tối đa cho request (10 giây)
  headers: {
    Accept: "application/json", // Chấp nhận dữ liệu JSON từ server
  },
});

//Lay thon bao loi API
export function errorMessage(error) {
  const message = error.response?.data?.message;

  if (typeof message === "string" && message) {
    return message;
  }

  if (error.code === "ECONNABORTED") {
    return "Yêu cầu vượt quá thời gian chờ.";
  }

  return "Không thể tải dữ liệu. Vui lòng thử lại.";
}

export default api;
