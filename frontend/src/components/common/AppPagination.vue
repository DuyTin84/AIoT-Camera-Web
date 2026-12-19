<script setup>
const props = defineProps({
  page: {
    type: Number,
    default: 1,
  },
  pageSize: {
    type: Number,
    default: 10,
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

// Xử lý khi người dùng bấm chuyển sang trang khác
function handleChange(newPage) {
  if (props.disabled) return; // Nếu đang bị disabled thì bỏ qua, không xử lý
  emit("change", newPage);
}
</script>

<template>
  <div class="pagination-wrapper">
    <a-pagination
      :current="page"
      :page-size="pageSize"
      :total="total"
      :disabled="disabled"
      :show-size-changer="false"
      show-less-items
      :show-total="(t) => `Tổng: ${t}`"
      @change="handleChange"
    />
  </div>
</template>

<style scoped>
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  padding: 12px 0;
}
</style>
