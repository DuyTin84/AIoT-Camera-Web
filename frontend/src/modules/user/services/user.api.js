import api from "../../../services/api.js";

//1. Lay danh sach user
export async function getUsers() {
  const response = await api.get("/users");

  return response.data;
}

// //2. Lay thong tin chi tiet user
// export async function getUserDetail(id, config = {}) {
//   const response = await api.get(`/users/${id}`, config);

//   return response.data;
// }

//3. Tao user moi
export async function createUser(payload) {
  const response = await api.post("/users", payload);

  return response.data;
}

//4. Cap nhat thong tin user
export async function updateUser(id, payload) {
  const response = await api.put(`/users/${id}`, payload);
  return response.data;
}

//5. Xoa user
export async function deleteUser(id) {
  const response = await api.delete(`/users/${id}`);
  return response.data;
}
