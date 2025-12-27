<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Profile Images</h4>
        </div>
      </div>
      <div class="card-body">
        <div class="row">
          <div v-for="i in 6" :key="i" class="col-sm-4 mb-3">
            <img :src="'/assets/images/page-img/p' + i + '.jpg'" class="img-fluid rounded" :alt="'photo-' + i">
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'ProfileImages' }
</script>

