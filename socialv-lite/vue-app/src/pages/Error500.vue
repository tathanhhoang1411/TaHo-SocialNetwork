<template>
  <div class="row no-gutters height-self-center">
    <div class="col-sm-12 text-center align-self-center">
      <div class="iq-error position-relative mt-5">
        <img src="/assets/images/error/500.png" class="img-fluid iq-error-img" alt="">
        <h2 class="mb-0 text-center">Oops! This Page is Not Working.</h2>
        <p class="text-center">The requested is Internal Server Error.</p>
        <router-link class="btn btn-primary mt-3" to="/"><i class="ri-home-4-line"></i>Back to Home</router-link>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Error500'
}
</script>
