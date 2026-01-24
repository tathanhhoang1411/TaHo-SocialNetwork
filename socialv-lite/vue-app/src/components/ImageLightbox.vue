<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="state.show" class="lightbox-overlay" @click.self="close">
        <div class="lightbox-content">
          <!-- Close Button -->
          <button class="close-btn" @click="close" aria-label="Close">
            <i class="ri-close-line"></i>
          </button>
          
          <!-- Image Container -->
          <div class="image-wrapper animate__animated animate__zoomIn animate__faster">
            <img :src="state.image" alt="Zoomed view" @click.stop />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
import { store } from '../store'

export default {
  name: 'ImageLightbox',
  computed: {
    state() {
      return store.lightboxState
    }
  },
  methods: {
    close() {
      store.hideLightbox()
    }
  }
}
</script>

<style scoped>
.lightbox-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(15, 23, 42, 0.8);
  backdrop-filter: blur(8px);
  z-index: 12000;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: zoom-out;
}

.lightbox-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-wrapper {
  background: transparent;
  padding: 0;
  border-radius: 0;
  box-shadow: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;
}

.image-wrapper img {
  width: 35vmin; /* 35% of the smaller screen dimension */
  height: 35vmin;
  min-width: 250px; /* Minimum size for visibility on very small screens */
  border-radius: 20px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
  object-fit: cover;
  cursor: default;
  border: 4px solid white;
}

.close-btn {
  position: absolute;
  top: -60px;
  right: 0;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #ffffff;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(4px);
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Dark mode adjustments */
:global(body.dark-mode) .image-wrapper {
  background: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* Mobile adjustments */
@media (max-width: 768px) {
  .close-btn {
    top: -50px;
    right: 50%;
    transform: translateX(50%);
  }
}
</style>
