import api from "../../../services/api.js";

export async function getPermissions() {
  const response = await api.get("/permissions");
  return response.data;
}

export async function createPermission(payload) {
  const response = await api.post("/permissions", payload);
  return response.data;
}

export async function updatePermission(id, payload) {
  const response = await api.put(`/permissions/${id}`, payload);
  return response.data;
}

export async function deletePermission(id) {
  const response = await api.delete(`/permissions/${id}`);
  return response.data;
}
