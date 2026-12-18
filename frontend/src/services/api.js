import axios from "axios";

//Khoi tao axios instance
const api = axios.create({
  baseURL: "/api", // Base URL cho tất cả các request
  timeout: 10000, // Thời gian chờ tối đa cho request (10 giây)
  headers: {
    Accept: "application/json", // Chấp nhận dữ liệu JSON từ server
  },
});

//Tu dong gan Bearer token vao moi request neu da dang nhap
api.interceptors.request.use((config) => {
  // Thêm token vào header Authorization nếu có
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

//Tu dong xu ly khi token het han hoac khong hop le (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    if (status === 401 && !requestUrl.includes("/auth/login")) {
      // Nếu nhận được lỗi 401 và không phải là request đăng nhập, xóa token và thông tin người dùng
      localStorage.removeItem("accessToken");
      localStorage.removeItem("authUser");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login"; // Chuyển hướng đến trang đăng nhập
      }
    }

    return Promise.reject(error);
  },
);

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
