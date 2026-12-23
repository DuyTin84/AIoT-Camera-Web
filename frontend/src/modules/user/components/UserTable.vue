<script setup>
import { formatDateTime } from "../../../utils/date.util.js";
import { computed } from "vue";

const props = defineProps({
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

const MAX_VISIBLE_DEVICES = 2;

const columns = computed(() => {
  const baseColumns = [
    { title: "STT", key: "index", width: 65 },
    { title: "Tên đăng nhập", dataIndex: "username", key: "username" },
    { title: "Họ tên", dataIndex: "fullName", key: "fullName" },
    { title: "Vai trò", dataIndex: "roles", key: "roles", width: 180 },
    {
      title: "Camera được giao",
      dataIndex: "devices",
      key: "devices",
      width: 220,
    },
    { title: "Trạng thái", dataIndex: "isActive", key: "isActive", width: 130 },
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

function isAdminUser(record) {
  return (record.roles || []).some((role) => role.code === "admin");
}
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

        <template v-else-if="column.key === 'roles'">
          <div v-if="record.roles?.length" class="tag-list">
            <a-tag
              v-for="role in record.roles"
              :key="role.id"
              :color="role.code === 'admin' ? 'purple' : 'geekblue'"
            >
              {{ role.name || role.code }}
            </a-tag>
          </div>
          <span v-else class="empty-text">--</span>
        </template>

        <template v-else-if="column.key === 'devices'">
          <a-tag v-if="isAdminUser(record)" color="gold">Toàn bộ (Admin)</a-tag>

          <div v-else-if="record.devices?.length" class="tag-list">
            <a-tag
              v-for="device in record.devices.slice(0, MAX_VISIBLE_DEVICES)"
              :key="device.id"
              color="cyan"
            >
              {{ device.cameraCode }}
            </a-tag>
            <a-popover
              v-if="record.devices.length > MAX_VISIBLE_DEVICES"
              :title="`Camera được giao (${record.devices.length})`"
              trigger="hover"
            >
              <template #content>
                <div class="popover-tags">
                  <a-tag
                    v-for="device in record.devices"
                    :key="device.id"
                    color="cyan"
                  >
                    {{ device.cameraCode }}
                  </a-tag>
                </div>
              </template>

              <a-tag class="more-tag">
                +{{ record.devices.length - MAX_VISIBLE_DEVICES }}
              </a-tag>
            </a-popover>
          </div>

          <span v-else class="empty-text">--</span>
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
            <a-button
              v-if="canUpdate"
              size="small"
              @click="emit('edit', record)"
            >
              Sửa
            </a-button>

            <a-tooltip
              v-if="canDelete"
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

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tag-list :deep(.ant-tag),
.popover-tags :deep(.ant-tag) {
  margin-inline-end: 0;
}

.popover-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-width: 320px;
}

.more-tag {
  cursor: pointer;
}

.empty-text {
  color: #94a3b8;
}
</style>
