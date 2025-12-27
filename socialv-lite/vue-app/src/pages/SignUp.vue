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
            <h1 class="mb-0">Sign up</h1>
            <p>Create your account to access SocialV.</p>
            <form class="mt-4" @submit.prevent="onSubmit">
              <div class="form-group">
                <label class="form-label">Username</label>
                <input v-model="username" type="text" class="form-control mb-0" placeholder="Enter username" required>
              </div>
              <div class="form-group">
                <label class="form-label">Avatar (JPG)</label>
                <input type="file" ref="fileInput" @change="handleFileUpload" class="form-control mb-0" accept="image/jpeg">
              </div>
              <div class="form-group">
                <label class="form-label">Email address</label>
                <input v-model="email" type="email" class="form-control mb-0" placeholder="Enter email" required>
              </div>
              <div class="form-group">
                <label class="form-label">Password</label>
                <div class="input-group">
                  <input :type="showPassword ? 'text' : 'password'" v-model="password" class="form-control mb-0" placeholder="Password" required>
                  <span class="input-group-text" @click="showPassword = !showPassword" style="cursor: pointer">
                    <i :class="showPassword ? 'ri-eye-line' : 'ri-eye-off-line'"></i>
                  </span>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Confirm Password</label>
                <div class="input-group">
                  <input :type="showConfirmPassword ? 'text' : 'password'" v-model="confirm" class="form-control mb-0" placeholder="Confirm password" required>
                  <span class="input-group-text" @click="showConfirmPassword = !showConfirmPassword" style="cursor: pointer">
                    <i :class="showConfirmPassword ? 'ri-eye-line' : 'ri-eye-off-line'"></i>
                  </span>
                </div>
              </div>
              <div class="d-inline-block w-100">
                <router-link to="/login" class="btn btn-soft-primary float-start">Back to Sign In</router-link>
                <button type="submit" class="btn btn-primary float-end" :disabled="loading">
                  {{ loading ? 'Signing up...' : 'Sign up' }}
                </button>
              </div>
              <div v-if="error" class="alert alert-danger mt-3">{{ error }}</div>
              <div v-if="success" class="alert alert-success mt-3">{{ success }}</div>
              <div class="sign-info mt-3">
                <span class="dark-color d-inline-block line-height-2">Already have an account? <router-link to="/login">Sign in</router-link></span>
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
import { register } from '../api/auth'

export default {
  name: 'SignUp',
  components: { AuthHero },
  data() {
    return {
      username: '',
      email: '',
      password: '',
      confirm: '',
      avatarFile: null,
      loading: false,
      error: null,
      success: null,
      showPassword: false,
      showConfirmPassword: false
    }
  },
  methods: {
    handleFileUpload(event) {
      this.avatarFile = event.target.files[0]
    },
    async onSubmit() {
      if (this.password !== this.confirm) {
        this.error = 'Passwords do not match'
        return
      }

      this.loading = true
      this.error = null
      this.success = null

      try {
        const formData = new FormData()
        formData.append('username', this.username)
        formData.append('password', this.password)
        formData.append('email', this.email)
        
        if (this.avatarFile) {
          formData.append('Avatar', this.avatarFile)
        }

        // Pass formData directly
        await register(formData)
        
        this.success = 'Đăng ký thành công! Đang chuyển hướng...'
        setTimeout(() => {
          this.$router.push('/login')
        }, 1500)
      } catch (err) {
        console.error('Registration failed:', err)
        console.log('Error Response:', err.response)
        
        let errorMsg = 'Đăng ký thất bại. Vui lòng thử lại.'
        
        if (err.response) {
            if (err.response.data) {
                const data = err.response.data
                // Handle different error structures
                if (typeof data === 'string') {
                    errorMsg = data
                } else {
                    errorMsg = data.message || data.title || JSON.stringify(data)
                    if (data.errors) {
                         // Extract validation errors nicely if possible
                         const errors = Object.values(data.errors).flat().join(', ')
                         if (errors) errorMsg += ': ' + errors
                    }
                }
            } else {
                errorMsg = `Lỗi máy chủ: ${err.response.status}`
            }
        } else if (err.message) {
            errorMsg = err.message
        }
        
        this.error = errorMsg
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
