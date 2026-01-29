<template>
  <div v-if="images && images.length > 0" class="user-post mt-3">
    <!-- 1 Image -->
    <div v-if="images.length === 1">
       <div class="overflow-hidden rounded" style="max-height: 700px;">
           <img :src="images[0]" @error="handleImageError" 
                class="img-fluid w-100 object-cover cursor-pointer" 
                style="object-fit: cover;"
                @click.stop="$emit('open-lightbox', 0)">
       </div>
    </div>

    <!-- 2 Images -->
    <div v-if="images.length === 2" class="row gx-2">
       <div class="col-6" v-for="(img, i) in images" :key="i">
          <img :src="img" @error="handleImageError" 
               class="img-fluid rounded w-100 h-100 cursor-pointer" 
               style="object-fit: cover; height: 450px;"
               @click.stop="$emit('open-lightbox', i)">
       </div>
    </div>

    <!-- 3+ Images -->
    <div v-if="images.length >= 3" class="image-grid-container-3 px-2">
       <div class="row gx-2 h-100">
           <!-- Left Column -->
           <div class="col-6 h-100">
               <img :src="images[0]" @error="handleImageError" 
                    class="img-fluid rounded w-100 h-100 cursor-pointer object-cover" 
                    @click.stop="$emit('open-lightbox', 0)">
           </div>
           
           <!-- Right Column -->
           <div class="col-6 d-flex flex-column gap-2 h-100">
               <!-- Top Right -->
               <div class="flex-grow-1 position-relative overflow-hidden rounded">
                   <img :src="images[1]" @error="handleImageError" 
                        class="img-fluid w-100 h-100 cursor-pointer object-cover" 
                        style="position: absolute; inset: 0;"
                        @click.stop="$emit('open-lightbox', 1)">
               </div>
               
                <!-- Bottom Right (with Overlay) -->
                <div class="flex-grow-1 position-relative overflow-hidden rounded cursor-pointer" @click.stop="$emit('open-lightbox', 2)">
                    <img :src="images[2]" @error="handleImageError" 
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
export default {
    name: 'PostImageGrid',
    props: {
        images: {
            type: Array,
            required: true
        }
    },
    methods: {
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
