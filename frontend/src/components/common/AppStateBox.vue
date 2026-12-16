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
  <div
    class="state-box"
    :class="`state-box--${type}`"
    :role="type === 'error' ? 'alert' : 'status'"
  >
    <div
      v-if="type === 'loading'"
      class="state-box__spinner"
      aria-hidden="true"
    ></div>

    <p v-if="title" class="state-box__title">{{ title }}</p>
    <p v-if="message" class="state-box__message">{{ message }}</p>

    <button
      type="button"
      v-if="actionText"
      class="state-box__action"
      :disabled="actionDisabled"
      @click="$emit('action')"
    >
      {{ actionText }}
    </button>
  </div>
</template>

<style scoped>
.state-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 32px 20px;
  text-align: center;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.state-box--error {
  background: #fef2f2;
  border-color: #fecaca;
}

.state-box__spinner {
  width: 28px;
  height: 28px;
  border: 3px solid #e2e8f0;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.state-box__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.state-box--error .state-box__title {
  color: #991b1b;
}

.state-box__message {
  margin: 0;
  max-width: 480px;
  font-size: 14px;
  color: #64748b;
}

.state-box--error .state-box__message {
  color: #b91c1c;
}

.state-box__action {
  margin-top: 4px;
  padding: 8px 16px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #f8fafc;
  color: #334155;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.state-box__action:hover:not(:disabled) {
  background: #f1f5f9;
}

.state-box--error .state-box__action {
  border-color: #dc2626;
  background: #dc2626;
  color: white;
}

.state-box--error .state-box__action:hover:not(:disabled) {
  background: #b91c1c;
}

.state-box__action:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
