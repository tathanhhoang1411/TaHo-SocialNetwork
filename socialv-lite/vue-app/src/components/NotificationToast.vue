<template>
  <div class="notification-container p-3">
    <TransitionGroup name="toast">
      <div v-for="n in store.notifications" :key="n.id" 
           :class="['toast-item px-3 py-2 mb-2 d-flex align-items-center shadow-lg', n.type]">
        <div class="toast-icon me-2">
          <i v-if="n.type === 'success'" class="ri-checkbox-circle-fill"></i>
          <i v-else-if="n.type === 'error'" class="ri-error-warning-fill"></i>
          <i v-else-if="n.type === 'warning'" class="ri-alert-fill"></i>
          <i v-else class="ri-information-fill"></i>
        </div>
        <div class="toast-message flex-grow-1 font-size-13 fw-500">
          {{ n.message }}
        </div>
        <div class="toast-close ms-2 cursor-pointer opacity-70 hover-opacity-100" @click="store.removeNotification(n.id)">
          <i class="ri-close-line"></i>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { store } from '../store'
</script>

<style scoped>
.notification-container {
    position: fixed;
    top: 80px;
    right: 20px;
    z-index: 99999;
    pointer-events: none;
    max-width: 320px;
    width: 100%;
}

.toast-item {
    pointer-events: auto;
    background: #ffffff;
    backdrop-filter: blur(10px);
    border-radius: 12px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    color: #0f172a;
    animation: slideIn 0.3s ease-out;
    transition: all 0.3s ease;
}

/* Dark mode support */
:global(body.dark-mode) .toast-item {
    background: #1e293b;
    color: #f8fafc;
    border-color: rgba(255, 255, 255, 0.1);
}

.toast-item.success {
    border-left: 4px solid #28a745;
}
.toast-item.error {
    border-left: 4px solid #dc3545;
}
.toast-item.warning {
    border-left: 4px solid #ffc107;
}
.toast-item.info {
    border-left: 4px solid #17a2b8;
}

.toast-icon i {
    font-size: 20px;
}

.success .toast-icon i { color: #28a745; }
.error .toast-icon i { color: #dc3545; }
.warning .toast-icon i { color: #ffc107; }
.info .toast-icon i { color: #17a2b8; }

.fw-500 { font-weight: 500; }

.toast-enter-active,
.toast-leave-active {
  transition: all 0.4s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(30px) scale(0.9);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(30px) scale(0.9);
}

@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateX(20px);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}
</style>
