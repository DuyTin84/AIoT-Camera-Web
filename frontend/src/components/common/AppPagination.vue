<script setup>
const props = defineProps({
  page: {
    type: Number,
    default: 1,
  },

  totalPages: {
    type: Number,
    default: 0,
  },

  total: {
    type: Number,
    default: 0,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["change"]);

function changePage(newPage) {
  if (props.disabled) return; //Nếu phân trang bị vô hiệu hóa, không thực hiện thay đổi trang

  if (newPage < 1 || newPage > props.totalPages) return; //Nếu trang mới không hợp lệ, không thực hiện thay đổi trang

  emit("change", newPage); //Phát ra sự kiện "change" với trang mới
}
</script>

<template>
  <div class="pagination">
    <p>Tổng số bản ghi: {{ total }}</p>

    <div v-if="totalPages > 0" class="pagination-actions">
      <button :disabled="page <= 1 || disabled" @click="changePage(page - 1)">
        Trước
      </button>

      <span>Trang {{ page }} / {{ totalPages }}</span>

      <button
        :disabled="page >= totalPages || disabled"
        @click="changePage(page + 1)"
      >
        Sau
      </button>
    </div>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px 0;
  font-size: 14px;
}

.pagination-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

button {
  padding: 8px 14px;
  border: 1px solid #cbd5e1;
  background: white;
  border-radius: 6px;
}

button:hover:not(:disabled) {
  background: #eff6ff;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
