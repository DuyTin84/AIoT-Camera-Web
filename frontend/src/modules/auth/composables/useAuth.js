import { ref, computed } from "vue";
import { loginApi, getMeApi, logoutApi } from "../services/auth.api.js";
import { setAuthHandlers } from "../../../services/api.js";
import { PERMISSIONS } from "../../../constants/rbac.constants.js";

const ACCESS_TOKEN_KEY = "accessToken";
const AUTH_USER_KEY = "authUser";

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(AUTH_USER_KEY);
    return null;
  }
}

const token = ref(localStorage.getItem(ACCESS_TOKEN_KEY) || "");
const user = ref(loadStoredUser());
let isSessionVerified = false;

const isAuthenticated = computed(() => Boolean(token.value));
const roles = computed(() => user.value?.roles || []);
const permissions = computed(() => user.value?.permissions || []);
//Kiem tra xem user co phai admin hay khong
const isAdmin = computed(() =>
  roles.value.some((role) => role.code === "admin"),
);

//Kiem tra xem quyen he thong co ton tai trong danh sach quyen cua user hay khong
function hasPermission(permissionCode) {
  if (!permissionCode) return true;
  return permissions.value.includes(permissionCode);
}

//Chi can co 1 trong cac quyen trong danh sach quyen thi tra ve true
function hasAnyPermission(permissionCodes = []) {
  return permissionCodes.some((code) => permissions.value.includes(code));
}

// Lay ra route mac dinh dua tren quyen cua user
function getDefaultRoute() {
  if (hasPermission(PERMISSIONS.DEVICE_READ)) return "/devices";
  if (hasPermission(PERMISSIONS.USER_READ)) return "/users";
  if (hasPermission(PERMISSIONS.ROLE_READ)) return "/roles";
  if (hasPermission(PERMISSIONS.PERMISSION_READ)) return "/permissions";
  return "/403";
}

// Luu thong tin dang nhap vao state va localStorage
function setAuth(accessToken, userData) {
  token.value = accessToken;
  user.value = userData;
  isSessionVerified = true;

  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
}

// Xoa thong tin dang nhap khoi state va localStorage
function clearAuth() {
  token.value = "";
  user.value = null;
  isSessionVerified = false;

  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

// Thuc hien dang nhap va luu thong tin dang nhap
async function login(credentials) {
  const result = await loginApi(credentials);
  setAuth(result.data.accessToken, result.data.user);
  return result.data;
}

async function logout() {
  try {
    await logoutApi();
  } catch {
    //// Vẫn xóa state phía client kể cả khi server không phản hồi
  } finally {
    clearAuth();
  }
}

setAuthHandlers({
  onRefresh: ({ accessToken, user: userData }) => {
    setAuth(accessToken, userData);
  },
  onSessionExpired: () => {
    clearAuth();
  },
});

//Lay thong tin moi nhat cua user tu server va cap nhat vao state va localStorage
async function refreshUser() {
  if (!token.value) {
    return false;
  }

  try {
    const result = await getMeApi();
    user.value = result.data;
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.data));
    isSessionVerified = true;
    return true;
  } catch (error) {
    const status = error.response?.status;
    if (status === 401 || status === 403) {
      clearAuth();
      return false;
    }

    return true;
  }
}

//Tranh goi API getMe nhieu lan khi user chuyen trang
async function ensureAuth() {
  if (!token.value) {
    return false;
  }

  if (isSessionVerified) {
    return true;
  }

  return refreshUser();
}

export function useAuth() {
  return {
    token,
    user,
    roles,
    permissions,
    isAdmin,
    isAuthenticated,
    hasPermission,
    hasAnyPermission,
    getDefaultRoute,
    login,
    logout,
    clearAuth,
    ensureAuth,
    refreshUser,
  };
}
