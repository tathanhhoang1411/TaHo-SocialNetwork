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
            <h1 class="mb-0">Recover Password</h1>
            <p>Enter your email to reset password.</p>
            <form class="mt-4" @submit.prevent="onSubmit">
              <div class="form-group">
                <label class="form-label">Email address</label>
                <input v-model="email" type="email" class="form-control mb-0" placeholder="Enter email" required>
              </div>
              <div class="d-inline-block w-100">
                <button type="submit" class="btn btn-primary float-end">Send reset link</button>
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
  name: 'RecoverPassword',
  components: { AuthHero },
  data() {
    return { email: '' }
  },
  methods: {
    onSubmit() {
      this.$router.push('/login')
    }
  }
}
</script>
