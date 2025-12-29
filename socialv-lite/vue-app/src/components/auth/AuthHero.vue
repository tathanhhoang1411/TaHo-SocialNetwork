<template>
  <div class="sign-in-detail text-white d-flex align-items-center justify-content-center h-100">
    <div class="sign-slider overflow-hidden text-center">
      <img src="/assets/images/logo-taho.png" class="img-fluid mb-4 logo-img" alt="logo">
    </div>
  </div>
</template>

<style scoped>
.logo-img {
  max-width: 80%;
  transition: all 0.3s ease;
}

@media (max-width: 767.98px) {
  .logo-img {
    max-width: 150px; /* Much smaller on mobile */
    margin-bottom: 1rem !important; /* Reduce bottom margin */
  }
  
  /* Reduce container height impact if necessary */
  .sign-in-detail {
    height: auto !important;
    padding: 1rem 0;
  }
}
</style>

<script>
export default { name: 'AuthHero' }
</script>
