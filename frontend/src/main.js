import { createApp } from "vue";
//import './style.css'
import App from "./App.vue";
import router from "./router/index.js";

import "./assets/styles/main.css";

const app = createApp(App); //Khoi tao ung dung Vue
app.use(router); //Dang ky router

app.mount("#app"); //Ket noi ung dung voi the div co id la app trong index.html
