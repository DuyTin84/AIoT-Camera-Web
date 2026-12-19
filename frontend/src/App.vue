<script setup>
import viVN from "ant-design-vue/es/locale/vi_VN";

const themeConfig = {
  token: {
    colorPrimary: "#2563eb",
    borderRadius: 6,
  },
};
</script>

<template>
  <a-config-provider :locale="viVN" :theme="themeConfig">
    <a-app>
      <RouterView />
    </a-app>
  </a-config-provider>
</template>
