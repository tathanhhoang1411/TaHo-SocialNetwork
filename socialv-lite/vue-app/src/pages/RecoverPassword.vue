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
                <button type="submit" class="btn btn-primary float-end" :disabled="loading">
                  {{ loading ? 'Sending...' : 'Send reset link' }}
                </button>
              </div>
              <div v-if="message" class="alert alert-success mt-3">{{ message }}</div>
              <div v-if="error" class="alert alert-danger mt-3">{{ error }}</div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import AuthHero from '../components/auth/AuthHero.vue'
import { forgotPassword } from '../api/auth'

export default {
  name: 'RecoverPassword',
  components: { AuthHero },
  data() {
    return { 
      email: '',
      loading: false,
      message: null,
      error: null
    }
  },
  methods: {
    async onSubmit() {
      this.loading = true
      this.message = null
      this.error = null
      
      try {
        await forgotPassword({ email: this.email })
        this.message = 'A new password has been sent to your email. Please check your inbox.'
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to process request. Please check if the email is correct.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
