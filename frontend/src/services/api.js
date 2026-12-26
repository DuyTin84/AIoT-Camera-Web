import axios from "axios";
import i18n from "../i18n/index.js";

// Khởi tạo axios instance
const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
  withCredentials: true, //Tự động gửi kèm cookie
  headers: {
    Accept: "application/json",
  },
});

//Lưu trữ các callback để xử lý khi token hết hạn hoặc refresh token thành công (dự phòng cho Pinia store)
let authHandlers = {
  onRefresh: null,
  onSessionExpired: null,
};

export function setAuthHandlers(handlers = {}) {
  authHandlers = {
    // Gộp các callback mới vào authHandlers, giữ lại các callback cũ nếu không được cung cấp
    ...authHandlers,
    ...handlers,
  };
}

// Biến lưu trữ Promise của request refresh token đang diễn ra, để tránh gửi nhiều request refresh cùng lúc
let refreshPromise = null;

// Kiểm tra xem URL có phải là endpoint liên quan đến xác thực hay không
function isAuthEndpoint(url = "") {
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/refresh") ||
    url.includes("/auth/logout")
  );
}

//Xóa dữ liệu đăng nhập và chuyển hướng người dùng đến trang /login
function redirectToLogin(reason = "session_expired") {
  if (authHandlers.onSessionExpired) {
    authHandlers.onSessionExpired();
  } else {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authUser");
  }
  if (window.location.pathname !== "/login") {
    //Lưu lại URL hiện tại (kèm query ?page=2...) để đăng nhập xong có thể quay lại đúng chỗ
    const redirect = encodeURIComponent(
      `${window.location.pathname}${window.location.search}`,
    );
    window.location.href = `/login?reason=${reason}&redirect=${redirect}`;
  }
}

// Gọi API xin cấp Access Token mới bằng Refresh Token (đang nằm trong cookie)
async function requestNewAccessToken() {
  const response = await axios.post(
    "/api/auth/refresh",
    {},
    {
      withCredentials: true,
      timeout: 10000,
      headers: { Accept: "application/json" },
    },
  );

  const authData = response.data?.data;
  if (!authData?.accessToken) {
    throw new Error("Missing accessToken in refresh response");
  }

  // Lưu token mới thông qua callback bên ngoài hoặc mặc định lưu vào localStorage
  if (authHandlers.onRefresh) {
    authHandlers.onRefresh(authData);
  } else {
    localStorage.setItem("accessToken", authData.accessToken);
    if (authData.user) {
      localStorage.setItem("authUser", JSON.stringify(authData.user));
    }
  }

  return authData.accessToken;
}

//Request Interceptor: chạy TRƯỚC khi request rời trình duyệt
// Tự động gắn Bearer token vào mỗi request nếu đã đăng nhập
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

//Response Interceptor: chạy NGAY KHI nhận kết quả từ server
// Tự động xử lý khi token hết hạn hoặc không hợp lệ (401)
api.interceptors.response.use(
  (response) => response, // Nếu thành công (2xx) thì trả kết quả luôn, không đụng vào
  async (error) => {
    const status = error.response?.status;
    const errorCode = error.response?.data?.errorCode;
    const originalRequest = error.config; // Thông tin của request vừa bị lỗi để lát gửi lại
    const requestUrl = originalRequest?.url || "";

    // Chỉ xử lý nếu lỗi là 401 và không phải API login/refresh/logout
    if (status === 401 && originalRequest && !isAuthEndpoint(requestUrl)) {
      // Chỉ tự động refresh khi backend báo rõ "hết hạn access token" VÀ request này chưa từng thử lại
      if (errorCode === "AUTH_TOKEN_EXPIRED" && !originalRequest._retry) {
        originalRequest._retry = true; // Đánh dấu đã thử lại 1 lần để tránh lặp vô hạn

        try {
          // Nếu chưa có request refresh nào đang chạy -> tạo mới
          // Nếu đang có rồi -> các request khác đứng chờ chung Promise đó
          if (!refreshPromise) {
            refreshPromise = requestNewAccessToken().finally(() => {
              // Dù thành công hay thất bại, khi xong thì mở khóa để lần hết hạn sau còn refresh tiếp
              refreshPromise = null;
            });
          }

          const newAccessToken = await refreshPromise;
          // Gắn token mới vào request cũ rồi gửi lại
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh thất bại (VD: refresh token cũng hết hạn) -> đá về trang login
          redirectToLogin("session_expired");
          return Promise.reject(refreshError);
        }
      }

      // Các lỗi 401 khác (phiên bị thu hồi, token giả mạo, user bị xóa, hoặc đã retry vẫn 401)
      redirectToLogin("session_expired");
    }
    // Đẩy lỗi tiếp ra cho nơi gọi API (component/store) xử lý bằng catch()
    return Promise.reject(error);
  },
);

// Bảng ánh xạ mã HTTP sang key lỗi mặc định (dùng khi backend không trả errorCode cụ thể)
const STATUS_FALLBACK_CODES = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  422: "VALIDATION_FAILED",
  429: "TOO_MANY_REQUESTS",
  500: "INTERNAL_SERVER_ERROR",
  502: "SERVICE_UNAVAILABLE",
  503: "SERVICE_UNAVAILABLE",
  504: "TIMEOUT_ERROR",
};

// Định dạng lỗi kiểm tra dữ liệu đầu vào (validation) từ mảng lỗi backend trả về
function formatValidationError(errors = []) {
  const { t, te } = i18n.global; //te() trả về true nếu key tồn tại trong i18n, false nếu không tồn tại
  const firstError = errors[0]; // Chỉ lấy lỗi đầu tiên để hiện thông báo ngắn gọn

  if (!firstError) {
    return t("errors.VALIDATION_FAILED");
  }

  // Lấy tên trường gốc (VD: "roleIds.0" -> "roleIds") để tra bản dịch tên trường
  const baseField = (firstError.field || "request").split(".")[0];
  const fieldKey = `fields.${baseField}`;
  const fieldLabel = te(fieldKey) ? t(fieldKey) : baseField;

  // Chuẩn hóa tên rule (VD: "min.string" -> "min_string") cho khớp format key của i18n
  const normalizedRule = (firstError.rule || "").replaceAll(".", "_");
  const ruleKey = `validation.${normalizedRule}`;

  // Nếu có câu dịch cho rule này thì ghép tên trường + tham số (VD: { field: "Mật khẩu", min: 8 })
  if (te(ruleKey)) {
    return t(ruleKey, {
      field: fieldLabel,
      ...(firstError.params || {}),
    });
  }
  // Nếu chưa định nghĩa rule trong i18n thì dùng câu lỗi validation mặc định
  return t("validation.default", { field: fieldLabel });
}

// Hàm dịch mọi lỗi Axios sang câu thông báo cho người dùng qua vue-i18n
export function errorMessage(error) {
  const { t, te } = i18n.global;

  // Không có đối tượng lỗi
  if (!error) {
    return t("errors.UNKNOWN_ERROR");
  }

  // Hết thời gian chờ (quá 10 giây)
  if (error.code === "ECONNABORTED") {
    return t("errors.TIMEOUT_ERROR");
  }

  // Không nhận được phản hồi nào từ server (mất mạng, server sập hoặc bị chặn CORS)
  if (!error.response) {
    return t("errors.NETWORK_ERROR");
  }

  const { status, data } = error.response;
  const { errorCode, params = {}, errors = [] } = data || {};

  // Ưu tiên 1: Lỗi validation có kèm danh sách chi tiết từng trường
  if (
    errorCode === "VALIDATION_FAILED" &&
    Array.isArray(errors) &&
    errors.length > 0
  ) {
    return formatValidationError(errors);
  }

  // Ưu tiên 2: Lỗi nghiệp vụ có errorCode khớp với file dịch i18n
  if (errorCode && te(`errors.${errorCode}`)) {
    return t(`errors.${errorCode}`, params);
  }

  if (import.meta.env.DEV && errorCode) {
    console.warn("[Unmapped errorCode]", { status, errorCode, params, errors });
  }

  // Ưu tiên 3: Dự phòng bằng mã HTTP (404, 500...), nếu không khớp thì báo lỗi không xác định
  const fallbackCode = STATUS_FALLBACK_CODES[status] || "UNKNOWN_ERROR";
  return t(`errors.${fallbackCode}`);
}

export default api;
