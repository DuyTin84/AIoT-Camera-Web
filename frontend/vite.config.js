import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],

  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    allowedHosts: true,
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
});

// server: {
//   host: "0.0.0.0",
//   port: 5173,
//   strictPort: true,
//   allowedHosts: true,
//   proxy: {
//     "/api": {
//       target: "http://localhost:4000",
//       changeOrigin: true,
//     },
//   },
// }
