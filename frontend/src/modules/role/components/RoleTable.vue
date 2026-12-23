<script setup>
import { computed } from "vue";
import { formatDateTime } from "../../../utils/date.util.js";

const props = defineProps({
  roles: {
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

const MAX_VISIBLE_PERMISSIONS = 3;

const columns = computed(() => {
  const baseColumns = [
    { title: "STT", key: "index", width: 65 },
    { title: "Mã vai trò", dataIndex: "code", key: "code", width: 160 },
    { title: "Tên vai trò", dataIndex: "name", key: "name", width: 200 },
    {
      title: "Quyền hạn",
      dataIndex: "permissions",
      key: "permissions",
      width: 280,
    },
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
      :data-source="roles"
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

        <template v-else-if="column.key === 'permissions'">
          <div v-if="record.permissions?.length" class="tag-list">
            <a-tag
              v-for="perm in record.permissions.slice(
                0,
                MAX_VISIBLE_PERMISSIONS,
              )"
              :key="perm.id"
              color="blue"
            >
              {{ perm.name }}
            </a-tag>
            <a-popover
              v-if="record.permissions.length > MAX_VISIBLE_PERMISSIONS"
              :title="`Danh sách quyền (${record.permissions.length})`"
              trigger="hover"
            >
              <template #content>
                <div class="popover-tags">
                  <a-tag
                    v-for="perm in record.permissions"
                    :key="perm.id"
                    color="blue"
                  >
                    {{ perm.name }}
                  </a-tag>
                </div>
              </template>

              <a-tag class="more-tag">
                +{{ record.permissions.length - MAX_VISIBLE_PERMISSIONS }}
              </a-tag>
            </a-popover>
          </div>
          <span v-else class="empty-text">--</span>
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

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-width: 280px;
}

.tag-list :deep(.ant-tag),
.popover-tags :deep(.ant-tag) {
  margin-inline-end: 0;
}

.popover-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-width: 340px;
}

.more-tag {
  cursor: pointer;
}

.empty-text {
  color: #94a3b8;
}

.description-cell {
  display: inline-block;
  min-width: 160px;
  max-width: 280px;
  white-space: normal;
  color: #475569;
}
</style>
