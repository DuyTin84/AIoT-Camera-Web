<script setup>
import { formatDateTime } from "../../../utils/date.util.js";

defineProps({
  roles: {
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
    <table class="role-table">
      <thead>
        <tr>
          <th>STT</th>
          <th>Mã vai trò</th>
          <th>Tên vai trò</th>
          <th>Mô tả</th>
          <th>Ngày tạo</th>
          <th style="text-align: center">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(role, index) in roles" :key="role.id">
          <td>{{ index + 1 }}</td>
          <td>
            <span class="role-code">{{ role.code }}</span>
          </td>
          <td class="role-name">{{ role.name }}</td>
          <td class="role-description">{{ role.description || "--" }}</td>
          <td>{{ formatDateTime(role.createdAt) }}</td>
          <td>
            <div class="action-group">
              <button
                type="button"
                class="action-btn action-btn--edit"
                @click="emit('edit', role)"
              >
                Sửa
              </button>
              <button
                type="button"
                class="action-btn action-btn--delete"
                :disabled="deletingId === role.id"
                @click="emit('delete', role)"
              >
                Xóa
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

.role-table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

.role-table th,
.role-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
  font-size: 14px;
}

.role-table th {
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
}

.role-table tbody tr:last-child td {
  border-bottom: none;
}

.role-code {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #0f172a;
  font-family: monospace;
  font-size: 13px;
  font-weight: 600;
}

.role-name {
  font-weight: 500;
  color: #0f172a;
}

.role-description {
  white-space: normal;
  min-width: 180px;
  max-width: 320px;
  color: #475569;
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
