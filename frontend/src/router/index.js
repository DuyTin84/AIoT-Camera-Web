import { createRouter, createWebHistory } from "vue-router";

import MainLayout from "../layouts/MainLayout.vue";

import LoginView from "../modules/auth/views/LoginView.vue";

import ForbiddenView from "../modules/auth/views/ForbiddenView.vue";

import DeviceListView from "../modules/device/views/DeviceListView.vue";

import DeviceDetailView from "../modules/device/views/DeviceDetailView.vue";

import UserListView from "../modules/user/views/UserListView.vue";

import RoleListView from "../modules/role/views/RoleListView.vue";

import PermissionListView from "../modules/permission/views/PermissionListView.vue";

import { useAuth } from "../modules/auth/composables/useAuth.js";
import { PERMISSIONS } from "../constants/rbac.constants.js";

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
        redirect: () => useAuth().getDefaultRoute(), // Chuyển hướng đến route mặc định dựa trên quyền của user
      },
      {
        path: "devices",
        name: "device-list",
        component: DeviceListView,
        meta: {
          permission: PERMISSIONS.DEVICE_READ, // Yêu cầu quyền DEVICE_READ để truy cập
        },
      },
      {
        path: "devices/:id",
        name: "device-detail",
        component: DeviceDetailView,
        props: true, //chuyển id từ URL thành Prop của Component chi tiết
        meta: {
          permission: PERMISSIONS.DEVICE_READ, // Yêu cầu quyền DEVICE_READ để truy cập
        },
      },
      {
        path: "users",
        name: "user-list",
        component: UserListView,
        meta: {
          permission: PERMISSIONS.USER_READ, // Yêu cầu quyền USER_READ để truy cập
        },
      },
      {
        path: "roles",
        name: "role-list",
        component: RoleListView,
        meta: {
          permission: PERMISSIONS.ROLE_READ, // Yêu cầu quyền ROLE_READ để truy cập
        },
      },
      {
        path: "permissions",
        name: "permission-list",
        component: PermissionListView,
        meta: {
          permission: PERMISSIONS.PERMISSION_READ, // Yêu cầu quyền PERMISSION_READ để truy cập
        },
      },
      {
        path: "403",
        name: "forbidden",
        component: ForbiddenView,
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const { isAuthenticated, ensureAuth, hasPermission, getDefaultRoute } =
    useAuth();

  if (to.meta.requiresAuth) {
    if (!isAuthenticated.value) {
      return { name: "login", query: { redirect: to.fullPath } }; // Chuyển hướng đến trang đăng nhập nếu chưa đăng nhập
    }

    const valid = await ensureAuth();
    if (!valid) {
      return { name: "login", query: { redirect: to.fullPath } }; // Chuyển hướng đến trang đăng nhập nếu token không hợp lệ
    }

    if (to.meta.permission && !hasPermission(to.meta.permission)) {
      return { name: "forbidden" }; // Chuyển hướng đến trang 403 nếu không có quyền truy cập
    }
  }

  if (to.meta.guestOnly && isAuthenticated.value) {
    const valid = await ensureAuth();
    if (valid) {
      return getDefaultRoute(); // Chuyển hướng đến trang mặc định nếu đã đăng nhập
    }
  }
});

export default router;
