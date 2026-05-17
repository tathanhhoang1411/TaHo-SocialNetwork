<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="state.show" class="confirm-overlay d-flex align-items-center justify-content-center" @click.self="cancel">
        <div class="confirm-card shadow-lg">
          <div class="confirm-header p-4 border-bottom d-flex align-items-center">
            <div class="icon-box me-3 bg-soft-primary rounded-circle d-flex align-items-center justify-content-center">
              <i class="ri-question-line text-primary font-size-24"></i>
            </div>
            <h4 class="mb-0 fw-bold">{{ state.title || 'Confirm Action' }}</h4>
          </div>
          <div class="confirm-body p-4">
            <p class="mb-0 font-size-16">{{ state.message }}</p>
          </div>
          <div class="confirm-footer p-4 d-flex justify-content-end gap-3 border-top">
            <button class="btn btn-soft-secondary px-4 py-2 rounded-pill font-size-14 fw-600" @click="cancel">Cancel</button>
            <button class="btn btn-primary px-4 py-2 rounded-pill shadow-sm font-size-14 fw-600" @click="confirm">Confirm</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
import { store } from '../store'

export default {
  name: 'ConfirmationModal',
  computed: {
    state() {
      return store.confirmState
    }
  },
  methods: {
    confirm() {
      store.hideConfirm(true)
    },
    cancel() {
      store.hideConfirm(false)
    }
  }
}
</script>

<style scoped>
.confirm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
  z-index: 100000; /* Higher than story viewer */
  transition: all 0.3s ease;
}

.confirm-card {
  width: 90%;
  max-width: 480px;
  background-color: var(--card-bg) !important;
  color: var(--text-main) !important;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  border: 1px solid var(--border-color) !important;
  animation: modalIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes modalIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.confirm-header {
  border-bottom: 1px solid var(--border-color) !important;
  background: transparent !important;
}

.confirm-header h4 {
  color: var(--text-main) !important;
  letter-spacing: -0.01em;
}

.icon-box {
  width: 50px;
  height: 50px;
  flex-shrink: 0;
}

.confirm-body p {
  color: var(--text-muted) !important;
  line-height: 1.6;
}

.confirm-footer {
  background: transparent !important;
  border-top: 1px solid var(--border-color) !important;
}

.btn-soft-secondary {
  background-color: rgba(108, 117, 125, 0.1);
  color: var(--text-muted);
  border: 1px solid transparent;
  transition: all 0.2s ease;
}

.btn-soft-secondary:hover {
  background-color: rgba(108, 117, 125, 0.2);
  color: var(--text-main);
  border-color: var(--border-color);
}

.btn-primary {
  transition: all 0.2s ease;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(80, 181, 255, 0.3) !important;
}

/* Modal Animations */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

/* Ensure icons are centered */
.ri-question-line {
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
