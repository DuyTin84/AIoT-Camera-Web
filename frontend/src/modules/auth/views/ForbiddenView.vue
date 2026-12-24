<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "../composables/useAuth.js";

const router = useRouter();
const { getDefaultRoute, logout } = useAuth();

const defaultRoute = computed(() => getDefaultRoute()); //Tim trang mac dinh duoc phep truy cap dua tren quyen cua user, neu khong co thi tra ve trang 403
const hasAccessiblePage = computed(() => defaultRoute.value !== "/403"); //Tai khoan con trang duoc phep truy cap vao trang nao khac trang 403 hay khong

//Chuyen huong ve trang mac dinh duoc phep truy cap
function goHome() {
  router.replace(defaultRoute.value);
}

//Dang xuat khoi he thong va chuyen huong ve trang login
async function handleLogout() {
  await logout();
  await router.replace({ name: "login" });
}
</script>
<template>
  <a-card class="forbidden-card">
    <a-result
      status="403"
      title="403 - Không có quyền truy cập"
      sub-title="Tài khoản của bạn không có quyền thực hiện hoặc xem trang này."
    >
      <template #extra>
        <a-space>
          <a-button v-if="hasAccessiblePage" type="primary" @click="goHome">
            Quay về trang chính
          </a-button>
          <a-button @click="handleLogout">Đăng xuất</a-button>
        </a-space>
      </template>
    </a-result>
  </a-card>
</template>

<style scoped>
.forbidden-card {
  max-width: 640px;
  margin: 24px auto;
}
</style>
