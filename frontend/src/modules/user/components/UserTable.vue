<script setup>
import { formatDateTime } from "../../../utils/date.util.js";

defineProps({
  users: {
    type: Array,
    default: () => [],
  },
  currentUserId: {
    type: String,
    default: "",
  },
  deletingId: {
    type: String,
    default: "",
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["edit", "delete"]);

const columns = [
  { title: "STT", key: "index", width: 65 },
  { title: "Tên đăng nhập", dataIndex: "username", key: "username" },
  { title: "Họ tên", dataIndex: "fullName", key: "fullName" },
  { title: "Trạng thái", dataIndex: "isActive", key: "isActive", width: 130 },
  { title: "Ngày tạo", dataIndex: "createdAt", key: "createdAt", width: 180 },
  { title: "Thao tác", key: "actions", align: "center", width: 150 },
];
</script>

<template>
  <a-card :body-style="{ padding: 0 }" class="table-card">
    <a-table
      :columns="columns"
      :data-source="users"
      :loading="loading"
      row-key="id"
      :pagination="false"
      :scroll="{ x: 'max-content' }"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>

        <template v-else-if="column.key === 'username'">
          <strong>{{ record.username }}</strong>
          <a-tag
            v-if="record.id === currentUserId"
            color="blue"
            style="margin-left: 8px"
          >
            Bạn
          </a-tag>
        </template>

        <template v-else-if="column.key === 'fullName'">
          {{ record.fullName || "--" }}
        </template>

        <template v-else-if="column.key === 'isActive'">
          <a-tag :color="record.isActive ? 'success' : 'error'">
            {{ record.isActive ? "Hoạt động" : "Đã khóa" }}
          </a-tag>
        </template>

        <template v-else-if="column.key === 'createdAt'">
          {{ formatDateTime(record.createdAt) }}
        </template>

        <template v-else-if="column.key === 'actions'">
          <a-space>
            <a-button size="small" @click="emit('edit', record)">
              Sửa
            </a-button>

            <a-tooltip
              :title="
                record.id === currentUserId
                  ? 'Không thể xóa tài khoản đang đăng nhập'
                  : ''
              "
            >
              <a-button
                size="small"
                danger
                :disabled="record.id === currentUserId"
                :loading="deletingId === record.id"
                @click="emit('delete', record)"
              >
                Xóa
              </a-button>
            </a-tooltip>
          </a-space>
        </template>
      </template>
    </a-table>
  </a-card>
</template>

<style scoped>
.table-card {
  overflow: hidden;
}
</style>
