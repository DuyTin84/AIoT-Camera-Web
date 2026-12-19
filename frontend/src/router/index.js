import { createRouter, createWebHistory } from "vue-router";

import MainLayout from "../layouts/MainLayout.vue";

import LoginView from "../modules/auth/views/LoginView.vue";

import DeviceListView from "../modules/device/views/DeviceListView.vue";

import DeviceDetailView from "../modules/device/views/DeviceDetailView.vue";

import UserListView from "../modules/user/views/UserListView.vue";

import RoleListView from "../modules/role/views/RoleListView.vue";

import PermissionListView from "../modules/permission/views/PermissionListView.vue";

import { useAuth } from "../modules/auth/composables/useAuth.js";

const routes = [
  {
    path: "/login",
    name: "login",
    component: LoginView,
    meta: {
      guestOnly: true, // Chỉ cho phép truy cập nếu chưa đăng nhập
    },
  },
  {
    path: "/",
    component: MainLayout,
    meta: {
      requiresAuth: true, // Yêu cầu đăng nhập để truy cập các route con
    },
    children: [
      {
        path: "",
        redirect: "/devices",
      },
      {
        path: "devices",
        name: "device-list",
        component: DeviceListView,
      },
      {
        path: "devices/:id",
        name: "device-detail",
        component: DeviceDetailView,
        props: true, //chuyển id từ URL thành Prop của Component chi tiết
      },
      {
        path: "users",
        name: "user-list",
        component: UserListView,
      },
      {
        path: "roles",
        name: "role-list",
        component: RoleListView,
      },
      {
        path: "permissions",
        name: "permission-list",
        component: PermissionListView,
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const { isAuthenticated, ensureAuth } = useAuth();

  if (to.meta.requiresAuth) {
    if (!isAuthenticated.value) {
      return { name: "login", query: { redirect: to.fullPath } }; // Chuyển hướng đến trang đăng nhập nếu chưa đăng nhập
    }

    const valid = await ensureAuth();
    if (!valid) {
      return { name: "login", query: { redirect: to.fullPath } }; // Chuyển hướng đến trang đăng nhập nếu token không hợp lệ
    }
  }

  if (to.meta.guestOnly && isAuthenticated.value) {
    const valid = await ensureAuth();
    if (valid) {
      return { name: "device-list" }; // Chuyển hướng đến trang danh sách thiết bị nếu đã đăng nhập
    }
  }
});

export default router;
