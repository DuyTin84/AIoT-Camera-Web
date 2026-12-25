import axios from "axios";
import i18n from "../i18n/index.js";

// Khởi tạo axios instance
const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

let authHandlers = {
  onRefresh: null,
  onSessionExpired: null,
};

export function setAuthHandlers(handlers = {}) {
  authHandlers = {
    ...authHandlers,
    ...handlers,
  };
}

let refreshPromise = null;

function isAuthEndpoint(url = "") {
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/refresh") ||
    url.includes("/auth/logout")
  );
}

function redirectToLogin(reason = "session_expired") {
  if (authHandlers.onSessionExpired) {
    authHandlers.onSessionExpired();
  } else {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authUser");
  }
  if (window.location.pathname !== "/login") {
    const redirect = encodeURIComponent(
      `${window.location.pathname}${window.location.search}`,
    );
    window.location.href = `/login?reason=${reason}&redirect=${redirect}`;
  }
}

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

// Tự động gắn Bearer token vào mỗi request nếu đã đăng nhập
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Tự động xử lý khi token hết hạn hoặc không hợp lệ (401)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const errorCode = error.response?.data?.errorCode;
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url || "";

    if (status === 401 && originalRequest && !isAuthEndpoint(requestUrl)) {
      // Chỉ tự động refresh khi Access Token hết hạn và request chưa được retry
      if (errorCode === "AUTH_TOKEN_EXPIRED" && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          if (!refreshPromise) {
            refreshPromise = requestNewAccessToken().finally(() => {
              refreshPromise = null;
            });
          }

          const newAccessToken = await refreshPromise;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          redirectToLogin("session_expired");
          return Promise.reject(refreshError);
        }
      }

      // Các lỗi 401 khác (phiên bị thu hồi, token giả mạo, user bị xóa...)
      redirectToLogin("session_expired");
    }

    return Promise.reject(error);
  },
);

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

function formatValidationError(errors = []) {
  const { t, te } = i18n.global; //te() trả về true nếu key tồn tại trong i18n, false nếu không tồn tại
  const firstError = errors[0];

  if (!firstError) {
    return t("errors.VALIDATION_FAILED");
  }

  // Lấy tên trường gốc (VD: "roleIds.0" -> "roleIds")
  const baseField = (firstError.field || "request").split(".")[0];
  const fieldKey = `fields.${baseField}`;
  const fieldLabel = te(fieldKey) ? t(fieldKey) : baseField;

  const normalizedRule = (firstError.rule || "").replaceAll(".", "_");
  const ruleKey = `validation.${normalizedRule}`;

  if (te(ruleKey)) {
    return t(ruleKey, {
      field: fieldLabel,
      ...(firstError.params || {}),
    });
  }

  return t("validation.default", { field: fieldLabel });
}

// Lấy thông báo lỗi API qua vue-i18n
export function errorMessage(error) {
  const { t, te } = i18n.global;

  if (!error) {
    return t("errors.UNKNOWN_ERROR");
  }

  if (error.code === "ECONNABORTED") {
    return t("errors.TIMEOUT_ERROR");
  }

  if (!error.response) {
    return t("errors.NETWORK_ERROR");
  }

  const { status, data } = error.response;
  const { errorCode, params = {}, errors = [] } = data || {};

  if (
    errorCode === "VALIDATION_FAILED" &&
    Array.isArray(errors) &&
    errors.length > 0
  ) {
    return formatValidationError(errors);
  }

  if (errorCode && te(`errors.${errorCode}`)) {
    return t(`errors.${errorCode}`, params);
  }

  if (import.meta.env.DEV && errorCode) {
    console.warn("[Unmapped errorCode]", { status, errorCode, params, errors });
  }

  const fallbackCode = STATUS_FALLBACK_CODES[status] || "UNKNOWN_ERROR";
  return t(`errors.${fallbackCode}`);
}

export default api;
