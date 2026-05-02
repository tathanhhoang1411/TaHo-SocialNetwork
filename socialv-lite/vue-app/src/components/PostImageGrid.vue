<template>
  <div v-if="images && images.length > 0" class="user-post mt-3">
    <!-- 1 Media Item -->
    <div v-if="images.length === 1">
       <div class="overflow-hidden rounded" style="max-height: 700px;">
           <!-- Single Video -->
           <video v-if="isVideo(images[0])"
                  :src="images[0]"
                  controls
                  class="w-100 rounded"
                  style="max-height: 700px; object-fit: contain; background: #000;">
           </video>
           <!-- Single Image -->
           <img v-else :src="images[0]" @error="handleImageError" 
                class="img-fluid w-100 object-cover cursor-pointer" 
                style="object-fit: cover;"
                @click.stop="$emit('open-lightbox', 0)">
       </div>
    </div>

    <!-- 2 Media Items -->
    <div v-if="images.length === 2" class="row gx-2">
       <div class="col-6" v-for="(item, i) in images" :key="i">
          <video v-if="isVideo(item)" :src="item" controls
                 class="img-fluid rounded w-100" style="height: 450px; object-fit: contain; background: #000;">
          </video>
          <img v-else :src="item" @error="handleImageError" 
               class="img-fluid rounded w-100 h-100 cursor-pointer" 
               style="object-fit: cover; height: 450px;"
               @click.stop="$emit('open-lightbox', i)">
       </div>
    </div>

    <!-- 3+ Media Items -->
    <div v-if="images.length >= 3" class="image-grid-container-3 px-2">
       <div class="row gx-2 h-100">
           <!-- Left Column -->
           <div class="col-6 h-100">
               <video v-if="isVideo(images[0])" :src="images[0]" controls
                      class="rounded w-100 h-100" style="object-fit: cover;">
               </video>
               <img v-else :src="images[0]" @error="handleImageError" 
                    class="img-fluid rounded w-100 h-100 cursor-pointer object-cover" 
                    @click.stop="$emit('open-lightbox', 0)">
           </div>
           
           <!-- Right Column -->
           <div class="col-6 d-flex flex-column gap-2 h-100">
               <!-- Top Right -->
               <div class="flex-grow-1 position-relative overflow-hidden rounded">
                   <video v-if="isVideo(images[1])" :src="images[1]" controls
                          class="w-100 h-100" style="position: absolute; inset: 0; object-fit: cover;">
                   </video>
                   <img v-else :src="images[1]" @error="handleImageError" 
                        class="img-fluid w-100 h-100 cursor-pointer object-cover" 
                        style="position: absolute; inset: 0;"
                        @click.stop="$emit('open-lightbox', 1)">
               </div>
               
                <!-- Bottom Right (with Overlay) -->
                <div class="flex-grow-1 position-relative overflow-hidden rounded cursor-pointer" @click.stop="$emit('open-lightbox', 2)">
                    <video v-if="isVideo(images[2])" :src="images[2]" controls
                           class="w-100 h-100" style="position: absolute; inset: 0; z-index: 1; object-fit: cover;">
                    </video>
                    <img v-else :src="images[2]" @error="handleImageError" 
                         class="img-fluid w-100 h-100 object-cover" 
                         style="position: absolute; inset: 0; z-index: 1;">
                    
                    <!-- Overlay Counter -->
                    <div v-if="images.length > 3" class="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" 
                         style="background: rgba(0,0,0,0.5); z-index: 2;">
                        <span class="text-white h1 mb-0 fw-bold">+{{ images.length - 3 }}</span>
                    </div>
                </div>
           </div>
       </div>
    </div>
  </div>
</template>

<script>
const VIDEO_EXTS = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv']

export default {
    name: 'PostImageGrid',
    props: {
        images: {
            type: Array,
            required: true
        }
    },
    methods: {
        isVideo(url) {
            if (!url) return false
            const lower = url.toLowerCase().split('?')[0] // strip query params
            return VIDEO_EXTS.some(ext => lower.endsWith(ext))
        },
        handleImageError(e) {
            e.target.src = '/assets/images/small/img-1.jpg'
        }
    }
}
</script>

<style scoped>
.cursor-pointer { cursor: pointer; }
.object-cover { object-fit: cover; }
.image-grid-container-3 {
    height: 650px;
    width: 100%;
}
@media (max-width: 768px) {
    .image-grid-container-3 {
        height: 350px;
    }
}
</style>
