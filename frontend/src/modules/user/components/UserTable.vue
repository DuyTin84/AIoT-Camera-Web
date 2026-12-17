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
});

const emit = defineEmits(["edit", "delete"]);
</script>

<template>
  <div class="table-container">
    <table class="user-table">
      <thead>
        <tr>
          <th>STT</th>
          <th>Tên đăng nhập</th>
          <th>Họ tên</th>
          <th>Trạng thái</th>
          <th>Ngày tạo</th>
          <th style="text-align: center">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(user, index) in users" :key="user.id">
          <td>{{ index + 1 }}</td>
          <td>
            <span class="username">{{ user.username }}</span>
            <span v-if="user.id === currentUserId" class="self-tag">Bạn</span>
          </td>
          <td>{{ user.fullName || "--" }}</td>
          <td>
            <span
              class="status-badge"
              :class="
                user.isActive
                  ? 'status-badge--active'
                  : 'status-badge--inactive'
              "
              >{{ user.isActive ? "Hoạt động" : "Đã khóa" }}</span
            >
          </td>
          <td>{{ formatDateTime(user.createdAt) }}</td>
          <td>
            <div class="action-group">
              <button
                type="button"
                class="action-btn action-btn--edit"
                @click="emit('edit', user)"
              >
                Sửa
              </button>
              <button
                type="button"
                class="action-btn action-btn--delete"
                :disabled="user.id === currentUserId || deletingId === user.id"
                :title="
                  user.id === currentUserId
                    ? 'Không thể xóa tài khoản đang đăng nhập'
                    : 'Xóa tài khoản'
                "
                @click="emit('delete', user)"
              >
                {{ deletingId === user.id ? "Đang xóa..." : "Xóa" }}
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-container {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow-x: auto;
}

.user-table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

.user-table th,
.user-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
  font-size: 14px;
}

.user-table th {
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
}

.user-table tbody tr:last-child td {
  border-bottom: none;
}

.username {
  font-weight: 500;
  color: #0f172a;
}

.self-tag {
  margin-left: 8px;
  padding: 2px 6px;
  border-radius: 4px;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 11px;
  font-weight: 600;
}

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.status-badge--active {
  background: #dcfce7;
  color: #166534;
}

.status-badge--inactive {
  background: #fee2e2;
  color: #991b1b;
}

.action-group {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.action-btn {
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.action-btn--edit {
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #1e293b;
}

.action-btn--edit:hover {
  background: #f1f5f9;
}

.action-btn--delete {
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #b91c1c;
}

.action-btn--delete:hover:not(:disabled) {
  background: #fee2e2;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
