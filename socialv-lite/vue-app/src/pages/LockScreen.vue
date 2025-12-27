<template>
  <section class="sign-in-page">
    <div id="container-inside">
      <div id="circle-small"></div>
      <div id="circle-medium"></div>
      <div id="circle-large"></div>
      <div id="circle-xlarge"></div>
      <div id="circle-xxlarge"></div>
    </div>
    <div class="container p-0">
      <div class="row no-gutters">
        <div class="col-md-6 text-center pt-5">
          <AuthHero />
        </div>
        <div class="col-md-6 bg-white pt-5 pb-lg-0 pb-5">
          <div class="sign-in-from">
            <h1 class="mb-0">Lock Screen</h1>
            <div class="d-flex align-items-center mb-3">
              <img src="/assets/images/user/1.jpg" alt="user" class="avatar-60 rounded-circle me-3">
              <div>
                <h5 class="mb-0">Bni Cyst</h5>
                <span class="text-muted">Available</span>
              </div>
            </div>
            <form class="mt-4" @submit.prevent="onSubmit">
              <div class="form-group">
                <label class="form-label">Password</label>
                <input v-model="password" type="password" class="form-control mb-0" placeholder="Password" required>
              </div>
              <div class="d-inline-block w-100">
                <button type="submit" class="btn btn-primary float-end">Unlock</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import AuthHero from '../components/auth/AuthHero.vue'

export default {
  name: 'LockScreen',
  components: { AuthHero },
  data() {
    return { password: '' }
  },
  methods: {
    onSubmit() {
      this.$router.push('/')
    }
  }
}
</script>
