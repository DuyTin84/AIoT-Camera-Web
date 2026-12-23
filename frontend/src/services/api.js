import axios from "axios";
import i18n from "../i18n/index.js";

// Khởi tạo axios instance
const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: {
    Accept: "application/json",
  },
});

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
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    if (status === 401 && !requestUrl.includes("/auth/login")) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("authUser");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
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
  500: "INTERNAL_SERVER_ERROR",
  502: "SERVICE_UNAVAILABLE",
  503: "SERVICE_UNAVAILABLE",
  504: "TIMEOUT_ERROR",
};

function formatValidationError(errors = []) {
  const { t, te } = i18n.global;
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
