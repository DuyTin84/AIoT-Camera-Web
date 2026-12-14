import { createRouter, createWebHistory } from "vue-router";

import MainLayout from "../layouts/MainLayout.vue";

import DeviceListView from "../modules/device/views/DeviceListView.vue";

import DeviceDetailView from "../modules/device/views/DeviceDetailView.vue";

const routes = [
  {
    path: "/",
    component: MainLayout,
    children: [
      {
        path: "",
        redirect: "/devices",
      },
      {
        path: "devices",
        name: "devices-list",
        component: DeviceListView,
      },
      {
        path: "devices/:id",
        name: "devices-detail",
        component: DeviceDetailView,
        props: true, //chuyển id từ URL thành Prop của Component chi tiết
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
