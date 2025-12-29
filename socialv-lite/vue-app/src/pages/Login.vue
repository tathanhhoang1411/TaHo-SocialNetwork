<template>
  <section class="sign-in-page min-vh-100 d-flex align-items-center justify-content-center py-5">
    <div id="container-inside">
      <div id="circle-small"></div>
      <div id="circle-medium"></div>
      <div id="circle-large"></div>
      <div id="circle-xlarge"></div>
      <div id="circle-xxlarge"></div>
    </div>
    <div class="container">
      <div class="row no-gutters h-100 align-items-center justify-content-center">
        <div class="col-md-6 text-center">
          <AuthHero />
        </div>
        <div class="col-md-6 bg-white rounded-3 shadow-lg">
          <div class="sign-in-from p-5">
            <h1 class="mb-0">Sign in</h1>

            <form class="mt-4" @submit.prevent="onSubmit">
              <div class="form-group">
                <label class="form-label">Username</label>
                <input v-model="username" type="text" class="form-control mb-0" placeholder="Enter username" required>
              </div>
              <div class="form-group">
                <label class="form-label">Email address</label>
                <input v-model="email" type="email" class="form-control mb-0" placeholder="Enter email" required>
              </div>
              <div class="form-group">
                <label class="form-label">Password</label>
                <a href="#" class="float-end">Forgot password?</a>
                <div class="input-group">
                  <input :type="showPassword ? 'text' : 'password'" v-model="password" class="form-control mb-0" placeholder="Password" required>
                  <span class="input-group-text" @click="showPassword = !showPassword" style="cursor: pointer">
                    <i :class="showPassword ? 'ri-eye-line' : 'ri-eye-off-line'"></i>
                  </span>
                </div>
              </div>
              <div class="d-inline-block w-100">
                <div class="form-check d-inline-block mt-2 pt-1">
                  <input v-model="rememberMe" class="form-check-input" type="checkbox" id="remember">
                  <label class="form-check-label" for="remember">Remember Me</label>
                </div>
                <button type="submit" class="btn btn-primary float-end" :disabled="loading">
                  {{ loading ? 'Signing in...' : 'Sign in' }}
                </button>
              </div>
              <div v-if="error" class="alert alert-danger mt-3">{{ error }}</div>
              <div class="sign-info">
                <span class="dark-color d-inline-block line-height-2">Don't have an account? <router-link to="/signup">Sign up</router-link></span>
                <ul class="iq-social-media">
                  <li><a href="#"><i class="ri-facebook-box-line"></i></a></li>
                  <li><a href="#"><i class="ri-twitter-line"></i></a></li>
                  <li><a href="#"><i class="ri-instagram-line"></i></a></li>
                </ul>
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
import { login } from '../api/auth'

export default {
  name: 'Login',
  components: { AuthHero },
  data() {
    return {
      username: '',
      email: '',
      password: '',
      loading: false,
      error: null,
      rememberMe: false,
      showPassword: false
    }
  },
  mounted() {
    // Check for saved login info
    const saved = localStorage.getItem('saved_login_info')
    if (saved) {
      try {
        const info = JSON.parse(atob(saved))
        if (info.username) this.username = info.username
        if (info.email) this.email = info.email
        if (info.password) this.password = info.password
        this.rememberMe = true
      } catch (e) {
        /* ignore */
      }
    }
  },
  methods: {
    async onSubmit() {
      this.loading = true
      this.error = null
      try {
        const data = await login({
          username: this.username,
          password: this.password,
          email: this.email
        })
        
        console.log('Login success:', data)
        const responseData = data.data
        const token = responseData?.token || responseData?.accessToken || (typeof responseData === 'string' ? responseData : null) || data.token
        
        if (token) {
           localStorage.setItem('token', token)
           
           const credentials = {
             username: this.username,
             password: this.password,
             email: this.email
           }
           
           // Silent login strict credentials (for auto-relogin)
           localStorage.setItem('encryptedCredentials', btoa(JSON.stringify(credentials)))
           
           // Remember Me logic (for pre-filling form)
           if (this.rememberMe) {
               localStorage.setItem('saved_login_info', btoa(JSON.stringify(credentials)))
           } else {
               localStorage.removeItem('saved_login_info')
           }
           
           this.$router.push('/')
        } else {
           console.error('Token not found. Response structure:', data)
           this.error = 'Login successful but could not retrieve token.'
        }
      } catch (err) {
        console.error('Login failed:', err)
        this.error = err.response?.data?.message || 'Login failed. Please check your credentials.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
