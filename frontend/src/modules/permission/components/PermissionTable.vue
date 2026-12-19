<script setup>
import { formatDateTime } from "../../../utils/date.util.js";

defineProps({
  permissions: {
    type: Array,
    default: () => [],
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
    <table class="permission-table">
      <thead>
        <tr>
          <th>STT</th>
          <th>Mã quyền</th>
          <th>Tên quyền</th>
          <th>Mô tả</th>
          <th>Ngày tạo</th>
          <th>Thao tác</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(permission, index) in permissions" :key="permission.id">
          <td>{{ index + 1 }}</td>
          <td>
            <span class="permission-code">{{ permission.code }}</span>
          </td>
          <td class="permission-name">{{ permission.name }}</td>
          <td class="permission-description">
            {{ permission.description || "--" }}
          </td>
          <td>{{ formatDateTime(permission.createdAt) }}</td>
          <td>
            <div class="action-group">
              <button
                type="button"
                class="action-btn action-btn--edit"
                @click="emit('edit', permission)"
              >
                Sửa
              </button>
              <button
                type="button"
                class="action-btn action-btn--delete"
                :disabled="deletingId === permission.id"
                @click="emit('delete', permission)"
              >
                {{ deletingId === permission.id ? "Đang xóa..." : "Xóa" }}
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

.permission-table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

.permission-table th,
.permission-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
  font-size: 14px;
}

.permission-table th {
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
}

.permission-table tbody tr:last-child td {
  border-bottom: none;
}

.permission-code {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #0f172a;
  font-family: monospace;
  font-size: 13px;
  font-weight: 600;
}

.permission-name {
  font-weight: 500;
  color: #0f172a;
}

.permission-description {
  white-space: normal;
  min-width: 180px;
  max-width: 320px;
  color: #475569;
}

.action-group {
  display: flex;
  gap: 8px;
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
