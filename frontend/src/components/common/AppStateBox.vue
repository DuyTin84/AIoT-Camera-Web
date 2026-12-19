<script setup>
defineProps({
  type: {
    type: String,
    default: "empty",
    validator: (value) => ["loading", "error", "empty"].includes(value),
  },
  title: {
    type: String,
    default: "",
  },
  message: {
    type: String,
    default: "",
  },
  actionText: {
    type: String,
    default: "",
  },
  actionDisabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["action"]);
</script>

<template>
  <a-card class="state-card" :role="type === 'error' ? 'alert' : 'status'">
    <div v-if="type === 'loading'" class="state-loading">
      <a-spin size="large" />
      <p v-if="title" class="state-title">{{ title }}</p>
      <p v-if="message" class="state-message">{{ message }}</p>
    </div>

    <a-result
      v-else-if="type === 'error'"
      status="error"
      :title="title || 'Đã xảy ra lỗi'"
      :sub-title="message"
    >
      <template v-if="actionText" #extra>
        <a-button
          type="primary"
          danger
          :disabled="actionDisabled"
          @click="emit('action')"
        >
          {{ actionText }}
        </a-button>
      </template>
    </a-result>

    <div v-else class="state-empty">
      <a-empty :description="title || 'Không có dữ liệu'" />
      <p v-if="message" class="state-message">{{ message }}</p>
      <a-button
        v-if="actionText"
        type="primary"
        :disabled="actionDisabled"
        @click="emit('action')"
      >
        {{ actionText }}
      </a-button>
    </div>
  </a-card>
</template>

<style scoped>
.state-loading,
.state-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px 12px;
  text-align: center;
}

.state-title {
  margin: 4px 0 0;
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.state-message {
  margin: 0;
  max-width: 480px;
  font-size: 14px;
  color: #64748b;
}
</style>
