<template>
  <audio v-if="blobUrl" controls class="voice-msg-player" :src="blobUrl">
    Your browser does not support the audio element.
  </audio>
  <div v-else class="d-flex align-items-center">
    <i class="ri-volume-up-line me-2"></i>
    <span class="text-muted font-size-12">Loading audio...</span>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import client from '../api/client';

const props = defineProps(['path']);
const blobUrl = ref('');
let isInternalBlob = false;

const loadAudio = async () => {
  if (!props.path) return;
  
  // If already a blob URL, use it directly
  if (props.path.startsWith('blob:')) {
    blobUrl.value = props.path;
    isInternalBlob = false;
    return;
  }

  try {
    // Use the media endpoint that requires authentication
    let apiPath = props.path;
    
    // If path already starts with /api/Chat/media/, use it directly
    if (apiPath.startsWith('/api/Chat/media/')) {
      apiPath = apiPath.substring('/api'.length); // Remove /api prefix for client
    }
    // If path starts with /Chat/media/, use it directly  
    else if (apiPath.startsWith('/Chat/media/')) {
      // Already good
    }
    // Otherwise, assume it's a relative path like Uploads/...
    else {
      const cleanPath = apiPath.startsWith('/') ? apiPath.substring(1) : apiPath;
      apiPath = `/Chat/media/${cleanPath}`;
    }
    
    const res = await client.get(apiPath, {
      responseType: 'blob' 
    });
    
    if (blobUrl.value && isInternalBlob) {
      URL.revokeObjectURL(blobUrl.value);
    }
    
    blobUrl.value = URL.createObjectURL(res.data);
    isInternalBlob = true;
  } catch (err) {
    console.error('SecureAudio: Failed to load audio:', err);
  }
};

onMounted(loadAudio);
watch(() => props.path, loadAudio);

onUnmounted(() => {
  if (blobUrl.value && isInternalBlob) {
    URL.revokeObjectURL(blobUrl.value);
  }
});
</script>

<style scoped>
.voice-msg-player {
  max-width: 250px;
  height: 32px;
}
</style>
