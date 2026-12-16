import { ref, computed } from "vue";
import { loginApi, getMeApi } from "../services/auth.api.js";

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

function setAuth(accessToken, userData) {
  token.value = accessToken;
  user.value = userData;
  isSessionVerified = true;

  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
}

function clearAuth() {
  token.value = "";
  user.value = null;
  isSessionVerified = false;

  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

async function login(credentials) {
  const result = await loginApi(credentials);
  setAuth(result.data.accessToken, result.data.user);
  return result.data;
}

function logout() {
  clearAuth();
}

async function ensureAuth() {
  if (!token.value) {
    return false;
  }

  if (isSessionVerified) {
    return true;
  }

  try {
    const result = await getMeApi();
    user.value = result.data;
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.data));
    isSessionVerified = true;
    return true;
  } catch (error) {
    if (error.response?.status === 401) {
      clearAuth();
      return false;
    }

    return true;
  }
}

export function useAuth() {
  return {
    token,
    user,
    isAuthenticated,
    login,
    logout,
    clearAuth,
    ensureAuth,
  };
}
