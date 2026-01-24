<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="state.show" class="confirm-overlay d-flex align-items-center justify-content-center" @click.self="cancel">
        <div class="confirm-card shadow-lg animate__animated animate__zoomIn animate__faster">
          <div class="confirm-header p-3 border-bottom d-flex align-items-center">
            <div class="icon-box me-3 bg-soft-primary rounded-circle d-flex align-items-center justify-content-center">
              <i class="ri-question-line text-primary font-size-24"></i>
            </div>
            <h5 class="mb-0 fw-bold">{{ state.title || 'Confirm Action' }}</h5>
          </div>
          <div class="confirm-body p-4">
            <p class="mb-0 text-secondary font-size-15 line-height-1-6">{{ state.message }}</p>
          </div>
          <div class="confirm-footer p-3 bg-light d-flex justify-content-end gap-2">
            <button class="btn btn-soft-secondary px-4 rounded-pill" @click="cancel">Cancel</button>
            <button class="btn btn-primary px-4 rounded-pill shadow-sm" @click="confirm">Confirm</button>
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
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(4px);
  z-index: 11000;
  transition: all 0.3s ease;
}

.confirm-card {
  width: 90%;
  max-width: 420px;
  background: #ffffff;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.confirm-header {
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  background: #fff;
}

.confirm-header h5 {
  color: #0f172a !important; /* Force high contrast */
  font-weight: 700;
}

.icon-box {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
}

.confirm-body p {
  color: #334155 !important; /* Force high contrast dark slate */
  font-weight: 500;
}

.confirm-footer {
  background: #f1f5f9 !important;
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

/* Base button overrides for reliability */
.btn-soft-secondary {
  background: #e2e8f0;
  color: #475569;
}

/* Dark mode overrides - using :global to reach body.dark-mode from inside teleported component */
:global(body.dark-mode) .confirm-card {
  background: #1e293b;
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

:global(body.dark-mode) .confirm-header {
  background: #1e293b;
  border-bottom-color: rgba(255, 255, 255, 0.1);
}

:global(body.dark-mode) .confirm-header h5 {
  color: #f8fafc !important;
}

:global(body.dark-mode) .confirm-body p {
  color: #e2e8f0 !important;
}

:global(body.dark-mode) .confirm-footer {
  background: #0f172a !important;
}

:global(body.dark-mode) .btn-soft-secondary {
  background: rgba(255, 255, 255, 0.08);
  color: #cbd5e1;
}

:global(body.dark-mode) .btn-soft-secondary:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
}
</style>
