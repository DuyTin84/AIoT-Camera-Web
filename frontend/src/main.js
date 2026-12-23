import { createApp } from "vue";
import Antd from "ant-design-vue";
import "ant-design-vue/dist/reset.css";

import App from "./App.vue";
import router from "./router/index.js";
import i18n from "./i18n/index.js";
import "./assets/styles/main.css";

const app = createApp(App);
app.use(router);
app.use(i18n);
app.use(Antd);
app.mount("#app");
