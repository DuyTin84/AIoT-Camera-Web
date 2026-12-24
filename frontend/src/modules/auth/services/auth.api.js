import api from "../../../services/api.js";

export async function loginApi(payload) {
  const response = await api.post("/auth/login", payload);
  return response.data;
}

export async function refreshApi() {
  const response = await api.post("/auth/refresh");
  return response.data;
}

export async function logoutApi() {
  const response = await api.post("/auth/logout");
  return response.data;
}

export async function getMeApi() {
  const response = await api.get("/auth/me");
  return response.data;
}
