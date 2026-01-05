<template>
  <img :src="outputSrc" v-if="outputSrc" class="chat-img img-fluid rounded" style="max-width: 200px; cursor: pointer;" @click="openFullImage" />
  <div v-else class="img-placeholder d-flex align-items-center justify-content-center bg-soft-secondary rounded" style="width: 150px; height: 100px;">
    <i class="ri-image-line font-size-24 text-secondary"></i>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import client from '../api/client';

const props = defineProps(['path']);
const outputSrc = ref('');
let isInternalBlob = false;

const loadImage = async () => {
  if (!props.path) return;
  
  if (props.path.startsWith('blob:')) {
    outputSrc.value = props.path;
    isInternalBlob = false; // Don't revoke if it's passed from outside
    return;
  }

  try {
    const cleanPath = props.path.startsWith('/') ? props.path.substring(1) : props.path;
    const res = await client.get(`/Chat/images/${cleanPath}`, {
      responseType: 'blob' 
    });
    if (outputSrc.value && isInternalBlob) {
        URL.revokeObjectURL(outputSrc.value);
    }
    outputSrc.value = URL.createObjectURL(res.data);
    isInternalBlob = true;
  } catch (err) {
    console.error('SecureImage: Failed to load image:', err);
  }
};

onMounted(loadImage);

import { watch } from 'vue';
watch(() => props.path, loadImage);

onUnmounted(() => {
  if (outputSrc.value && isInternalBlob) {
    URL.revokeObjectURL(outputSrc.value);
  }
});

const openFullImage = () => {
    if (outputSrc.value) {
        window.open(outputSrc.value, '_blank');
    }
};
</script>

<style scoped>
.chat-img {
    transition: transform 0.2s;
}
.chat-img:hover {
    transform: scale(1.02);
}
</style>
