<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Images</h4>
        </div>
      </div>
      <div class="card-body">
        <div class="row">
          <div class="col-md-3 col-sm-4 col-6 mb-3" v-for="i in 8" :key="i">
            <img :src="'/assets/images/page-img/p' + ((i%6)+1) + '.jpg'" class="img-fluid rounded" :alt="'image-'+i">
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UIImages' }
</script>

