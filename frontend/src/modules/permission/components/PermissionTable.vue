<script setup>
import { computed } from "vue";
import { formatDateTime } from "../../../utils/date.util.js";

const props = defineProps({
  permissions: {
    type: Array,
    default: () => [],
  },
  deletingId: {
    type: String,
    default: "",
  },
  loading: {
    type: Boolean,
    default: false,
  },
  canUpdate: {
    type: Boolean,
    default: false,
  },
  canDelete: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["edit", "delete"]);

const columns = computed(() => {
  const baseColumns = [
    { title: "STT", key: "index", width: 65 },
    { title: "Mã quyền", dataIndex: "code", key: "code", width: 180 },
    { title: "Tên quyền", dataIndex: "name", key: "name", width: 200 },
    { title: "Mô tả", dataIndex: "description", key: "description" },
    { title: "Ngày tạo", dataIndex: "createdAt", key: "createdAt", width: 180 },
  ];

  if (props.canUpdate || props.canDelete) {
    baseColumns.push({
      title: "Thao tác",
      key: "actions",
      align: "center",
      width: 150,
    });
  }

  return baseColumns;
});
</script>

<template>
  <a-card :body-style="{ padding: 0 }" class="table-card">
    <a-table
      :columns="columns"
      :data-source="permissions"
      :loading="loading"
      row-key="id"
      :pagination="false"
      :scroll="{ x: 'max-content' }"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>

        <template v-else-if="column.key === 'code'">
          <a-typography-text code strong>{{ record.code }}</a-typography-text>
        </template>

        <template v-else-if="column.key === 'name'">
          <strong>{{ record.name }}</strong>
        </template>

        <template v-else-if="column.key === 'description'">
          <span class="description-cell">{{ record.description || "--" }}</span>
        </template>

        <template v-else-if="column.key === 'createdAt'">
          {{ formatDateTime(record.createdAt) }}
        </template>

        <template v-else-if="column.key === 'actions'">
          <a-space>
            <a-button
              v-if="canUpdate"
              size="small"
              @click="emit('edit', record)"
            >
              Sửa
            </a-button>

            <a-button
              v-if="canDelete"
              size="small"
              danger
              :loading="deletingId === record.id"
              @click="emit('delete', record)"
            >
              Xóa
            </a-button>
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

.description-cell {
  display: inline-block;
  min-width: 180px;
  max-width: 320px;
  white-space: normal;
  color: #475569;
}
</style>
