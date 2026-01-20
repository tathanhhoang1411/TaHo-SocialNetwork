<template>
  <section class="sign-in-page min-vh-100 d-flex align-items-center justify-content-center py-5">
    <!-- Original Animated Circles Background -->
    <div id="container-inside">
      <div id="circle-small"></div>
      <div id="circle-medium"></div>
      <div id="circle-large"></div>
      <div id="circle-xlarge"></div>
      <div id="circle-xxlarge"></div>
    </div>

    <div class="container">
      <div class="row no-gutters h-100 align-items-center justify-content-center">
        <!-- Left: AuthHero Logo -->
        <div class="col-md-6 text-center">
          <AuthHero />
        </div>

        <!-- Right: Glass Card -->
        <div class="col-md-6">

        <!-- Tab Pills -->
        <div class="tab-pills">
          <button 
            @click="activeTab = 'login'" 
            :class="['pill-btn', { active: activeTab === 'login' }]"
          >
            <i class="ri-login-box-line"></i>
            Sign In
          </button>
          <button 
            @click="activeTab = 'signup'" 
            :class="['pill-btn', { active: activeTab === 'signup' }]"
          >
            <i class="ri-user-add-line"></i>
            Sign Up
          </button>
        </div>

        <!-- Forms with Transition -->
        <div class="forms-wrapper">
          <transition name="fade-slide" mode="out-in">
            <!-- Login Form -->
            <div v-if="activeTab === 'login'" key="login" class="auth-form">
              <form @submit.prevent="onLogin">
                <div class="input-group-glass">
                  <i class="ri-user-line input-icon"></i>
                  <input 
                    v-model="loginForm.username" 
                    type="text" 
                    placeholder="Username" 
                    required
                  >
                </div>

                <div class="input-group-glass">
                  <i class="ri-mail-line input-icon"></i>
                  <input 
                    v-model="loginForm.email" 
                    type="email" 
                    placeholder="Email" 
                    required
                  >
                </div>

                <div class="input-group-glass">
                  <i class="ri-lock-line input-icon"></i>
                  <input 
                    :type="loginForm.showPassword ? 'text' : 'password'" 
                    v-model="loginForm.password" 
                    placeholder="Password" 
                    required
                  >
                  <i 
                    @click="loginForm.showPassword = !loginForm.showPassword"
                    :class="loginForm.showPassword ? 'ri-eye-line' : 'ri-eye-off-line'" 
                    class="toggle-password"
                  ></i>
                </div>

                <div class="form-extras">
                  <label class="remember-checkbox">
                    <input v-model="loginForm.rememberMe" type="checkbox">
                    <span>Remember me</span>
                  </label>
                  <router-link to="/recover" class="forgot-link">Forgot password?</router-link>
                </div>

                <button type="submit" class="glass-btn primary" :disabled="loginForm.loading">
                  <span v-if="!loginForm.loading">
                    <i class="ri-login-circle-line"></i>
                    Sign In
                  </span>
                  <span v-else>
                    <i class="ri-loader-4-line spin"></i>
                    Signing in...
                  </span>
                </button>

                <div v-if="loginForm.error" class="alert-glass error">
                  <i class="ri-error-warning-line"></i>
                  {{ loginForm.error }}
                </div>
              </form>
            </div>

            <!-- Signup Form (Step 1) -->
            <div v-else-if="activeTab === 'signup' && !verifyMode" key="signup" class="auth-form">
              <form @submit.prevent="onSignup">
                <div class="input-group-glass">
                  <i class="ri-user-line input-icon"></i>
                  <input 
                    v-model="signupForm.username" 
                    type="text" 
                    placeholder="Username" 
                    required
                  >
                </div>

                <div class="input-group-glass">
                  <i class="ri-mail-line input-icon"></i>
                  <input 
                    v-model="signupForm.email" 
                    type="email" 
                    placeholder="Email" 
                    required
                  >
                </div>

                <div class="input-group-glass">
                  <i class="ri-lock-line input-icon"></i>
                  <input 
                    :type="signupForm.showPassword ? 'text' : 'password'" 
                    v-model="signupForm.password" 
                    placeholder="Password" 
                    required
                  >
                  <i 
                    @click="signupForm.showPassword = !signupForm.showPassword"
                    :class="signupForm.showPassword ? 'ri-eye-line' : 'ri-eye-off-line'" 
                    class="toggle-password"
                  ></i>
                </div>

                <div class="input-group-glass">
                  <i class="ri-lock-line input-icon"></i>
                  <input 
                    :type="signupForm.showConfirmPassword ? 'text' : 'password'" 
                    v-model="signupForm.confirm" 
                    placeholder="Confirm Password" 
                    required
                  >
                  <i 
                    @click="signupForm.showConfirmPassword = !signupForm.showConfirmPassword"
                    :class="signupForm.showConfirmPassword ? 'ri-eye-line' : 'ri-eye-off-line'" 
                    class="toggle-password"
                  ></i>
                </div>

                <button type="submit" class="glass-btn primary" :disabled="signupForm.loading">
                  <span v-if="!signupForm.loading">
                    <i class="ri-user-add-line"></i>
                    Create Account
                  </span>
                  <span v-else>
                    <i class="ri-loader-4-line spin"></i>
                    Creating...
                  </span>
                </button>

                <div v-if="signupForm.error" class="alert-glass error">
                  <i class="ri-error-warning-line"></i>
                  {{ signupForm.error }}
                </div>
              </form>
            </div>

            <!-- Email Verification (Step 2) -->
            <div v-else-if="activeTab === 'signup' && verifyMode" key="verify" class="auth-form">
              <div class="verify-header text-center mb-4">
                <i class="ri-mail-send-line verify-icon"></i>
                <h3 class="verify-title">Check Your Email</h3>
                <p class="verify-text">We've sent a verification code to<br><strong>{{ signupForm.email }}</strong></p>
              </div>

              <form @submit.prevent="onVerify">
                <div class="input-group-glass">
                  <i class="ri-key-line input-icon"></i>
                  <input 
                    v-model="verifyForm.code" 
                    type="text" 
                    placeholder="Enter 6-digit code" 
                    maxlength="20"
                    class="text-center fw-bold"
                    required
                  >
                </div>

                <button type="submit" class="glass-btn primary" :disabled="verifyForm.loading">
                  <span v-if="!verifyForm.loading">
                    <i class="ri-checkbox-circle-line"></i>
                    Verify & Login
                  </span>
                  <span v-else>
                    <i class="ri-loader-4-line spin"></i>
                    Verifying...
                  </span>
                </button>

                <div v-if="verifyForm.error" class="alert-glass error">
                  <i class="ri-error-warning-line"></i>
                  {{ verifyForm.error }}
                </div>
                <div v-if="verifyForm.success" class="alert-glass success">
                  <i class="ri-checkbox-circle-line"></i>
                  {{ verifyForm.success }}
                </div>

                <!-- Resend Code -->
                <div class="text-center mt-3">
                  <p class="resend-text">Didn't receive the code?</p>
                  <button 
                    type="button" 
                    @click="onResendCode" 
                    class="btn-link-glass"
                    :disabled="resendCooldown > 0"
                  >
                    <span v-if="resendCooldown === 0">Resend Code</span>
                    <span v-else>Resend in {{ resendCooldown }}s</span>
                  </button>
                </div>

                <!-- Back Button -->
                <div class="text-center mt-3">
                  <button type="button" @click="backToSignup" class="btn-link-glass">
                    <i class="ri-arrow-left-line"></i> Back to Sign Up
                  </button>
                </div>
              </form>
            </div>
          </transition>

          <!-- Social Login (Persistent) -->
          <div v-show="!verifyMode && activeTab !== 'verify'" class="social-login-section">
            <div class="social-divider">
              <span>or continue with</span>
            </div>
            <div class="social-buttons">
              <!-- Google Standard Button Container -->
              <div id="google-login-btn"></div>
            </div>
          </div>
        </div>
      </div><!-- End col-md-6 -->
    </div><!-- End row -->
  </div><!-- End container -->
  </section>
</template>

<script>
import AuthHero from '../components/auth/AuthHero.vue'
import { login, register, confirmEmail, resendVerificationCode, googleLogin } from '../api/auth'

export default {
  name: 'Auth',
  components: { AuthHero },
  data() {
    return {
      activeTab: 'login',
      verifyMode: false,
      resendCooldown: 0,
      loginForm: {
        username: '',
        email: '',
        password: '',
        rememberMe: false,
        showPassword: false,
        loading: false,
        error: null
      },
      signupForm: {
        username: '',
        email: '',
        password: '',
        confirm: '',
        showPassword: false,
        showConfirmPassword: false,
        loading: false,
        error: null
      },
      verifyForm: {
        code: '',
        loading: false,
        error: null,
        success: null
      }
    }
  },
  mounted() {
    if (this.$route.path === '/signup') {
      this.activeTab = 'signup'
    }

    const saved = localStorage.getItem('saved_login_info')
    if (saved) {
      try {
        const info = JSON.parse(atob(saved))
        if (info.username) this.loginForm.username = info.username
        if (info.email) this.loginForm.email = info.email
        if (info.password) this.loginForm.password = info.password
        this.loginForm.rememberMe = true
      } catch (e) {}
    }

    // Initialize Google Login
    this.initGoogleLogin()
  },
  methods: {
    async onLogin() {
      this.loginForm.loading = true
      this.loginForm.error = null
      
      try {
        const data = await login({
          username: this.loginForm.username,
          password: this.loginForm.password,
          email: this.loginForm.email
        })
        
        const responseData = data.data
        const token = responseData?.token || responseData?.accessToken || (typeof responseData === 'string' ? responseData : null) || data.token
        
        if (token) {
          localStorage.setItem('token', token)
          
          const credentials = {
            username: this.loginForm.username,
            password: this.loginForm.password,
            email: this.loginForm.email
          }
          
          localStorage.setItem('encryptedCredentials', btoa(JSON.stringify(credentials)))
          
          if (this.loginForm.rememberMe) {
            localStorage.setItem('saved_login_info', btoa(JSON.stringify(credentials)))
          } else {
            localStorage.removeItem('saved_login_info')
          }
          
          this.$router.push('/')
        } else {
          this.loginForm.error = 'Login successful but could not retrieve token.'
        }
      } catch (err) {
        this.loginForm.error = err.response?.data?.message || 'Invalid credentials. Please try again.'
      } finally {
        this.loginForm.loading = false
      }
    },

    async onSignup() {
      if (this.signupForm.password !== this.signupForm.confirm) {
        this.signupForm.error = 'Passwords do not match'
        return
      }

      this.signupForm.loading = true
      this.signupForm.error = null

      try {
        const formData = new FormData()
        formData.append('Username', this.signupForm.username)
        formData.append('Password', this.signupForm.password)
        formData.append('Email', this.signupForm.email)
        formData.append('Avatar', '') // Optional avatar
        
        await register(formData)
        
        // Move to verification step
        this.verifyMode = true
      } catch (err) {
        let errorMsg = 'Registration failed. Please try again.'
        
        if (err.response) {
          // Handle 409 Conflict specifically
          if (err.response.status === 409) {
            errorMsg = 'Username or Email already exists. Please use different credentials.'
          } else if (err.response.data) {
            const data = err.response.data
            if (typeof data === 'string') {
              errorMsg = data
            } else {
              errorMsg = data.message || data.title || JSON.stringify(data)
              if (data.errors) {
                const errors = Object.values(data.errors).flat().join(', ')
                if (errors) errorMsg += ': ' + errors
              }
            }
          } else {
            errorMsg = `Server Error: ${err.response.status}`
          }
        } else if (err.message) {
          errorMsg = err.message
        }
        
        this.signupForm.error = errorMsg
      } finally {
        this.signupForm.loading = false
      }
    },

    async onVerify() {
      this.verifyForm.loading = true
      this.verifyForm.error = null
      this.verifyForm.success = null

      try {
        const res = await confirmEmail({
          email: this.signupForm.email,
          code: this.verifyForm.code
        })

        if (res.success && res.data?.token) {
          this.verifyForm.success = 'Verification successful! Logging you in...'
          
          // Save token
          localStorage.setItem('token', res.data.token)
          localStorage.setItem('user', JSON.stringify(res.data))
          
          // Redirect to main page
          setTimeout(() => {
            this.$router.push('/')
            window.location.reload()
          }, 1000)
        } else {
          this.verifyForm.error = 'Invalid verification code. Please try again.'
        }
      } catch (err) {
        this.verifyForm.error = err.response?.data?.message || 'Verification failed. Please check your code.'
      } finally {
        this.verifyForm.loading = false
      }
    },

    async onResendCode() {
      if (this.resendCooldown > 0) return

      try {
        await resendVerificationCode(this.signupForm.email)
        
        // Start 60s cooldown
        this.resendCooldown = 60
        const interval = setInterval(() => {
          this.resendCooldown--
          if (this.resendCooldown <= 0) {
            clearInterval(interval)
          }
        }, 1000)
        
        this.verifyForm.success = 'Verification code resent to your email!'
        setTimeout(() => { this.verifyForm.success = null }, 3000)
      } catch (err) {
        this.verifyForm.error = 'Failed to resend code. Please try again.'
      }
    },

    backToSignup() {
      this.verifyMode = false
      this.verifyForm.code = ''
      this.verifyForm.error = null
      this.verifyForm.success = null
      this.resendCooldown = 0
    },

    initGoogleLogin() {
      if (typeof window.google === 'undefined') {
        // Retry if script not loaded yet
        setTimeout(() => this.initGoogleLogin(), 500)
        return
      }

      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
      console.log('GoogleLogin: Initializing with ClientID:', clientId)

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: this.handleGoogleResponse,
        auto_select: false,
        cancel_on_tap_outside: true
      })

      // Render the standard Google button
      window.google.accounts.id.renderButton(
        document.getElementById('google-login-btn'),
        { 
          theme: 'filled_blue', // Use blue theme for the classic 'G' logo
          size: 'large', 
          shape: 'circle',
          type: 'icon',
        }
      )
    },

    triggerGoogleLogin() {
      // Standard button handles its own click, 
      // but we keep the method for one-tap/prompt if needed
      if (typeof window.google !== 'undefined') {
        window.google.accounts.id.prompt()
      }
    },

    async handleGoogleResponse(response) {
      const idToken = response.credential
      if (!idToken) return

      this.loginForm.loading = true
      this.loginForm.error = null

      try {
        const res = await googleLogin(idToken)
        const responseData = res.data || res // Handle potential axios data unwrapping
        
        const token = responseData?.token || responseData?.accessToken || (typeof responseData === 'string' ? responseData : null)
        const user = responseData?.user || responseData
        
        if (token) {
          localStorage.setItem('token', token)
          
          // Store user info if available
          if (user && typeof user === 'object') {
            localStorage.setItem('user', JSON.stringify(user))
          }
          
          // For credentials, we store email and a marker that this is a Google login
          // We don't store a password for Google accounts
          const credentials = { 
            email: user?.email || user?.Email, 
            method: 'google' 
          }
          localStorage.setItem('encryptedCredentials', btoa(JSON.stringify(credentials)))
          
          // Redirect to main page and reload to sync all components
          this.$router.push('/')
          setTimeout(() => {
            window.location.reload()
          }, 100)
        } else {
          this.loginForm.error = 'Google login successful but no access token was returned.'
        }
      } catch (err) {
        console.error('Auth: Google Login Error:', err)
        this.loginForm.error = err.response?.data?.message || err.response?.data || 'Google Login failed. Please try again.'
      } finally {
        this.loginForm.loading = false
      }
    }
  }
}
</script>

<style scoped>
/* Updated Glassmorphism with Original Background */

/* No need for custom background - using existing animated circles */

/* Card Wrapper for col-md-6 */
.col-md-6 {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

/* Tab Pills */
.tab-pills {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 0.5rem;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.25);
}

.pill-btn {
  flex: 1;
  background: transparent;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 15px;
  color: rgba(255, 255, 255, 0.85);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.pill-btn i {
  font-size: 1.2rem;
}

.pill-btn:hover {
  color: white;
  background: rgba(255, 255, 255, 0.1);
}

.pill-btn.active {
  background: rgba(255, 255, 255, 0.3);
  color: white;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
}

/* Forms */
.forms-wrapper {
  min-height: 420px;
}

.auth-form form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* Glass Input Groups */
.input-group-glass {
  position: relative;
  display: flex;
  align-items: center;
}

.input-group-glass input {
  width: 100%;
  padding: 1rem 1rem 1rem 3rem;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 15px;
  color: white;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.input-group-glass input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

.input-group-glass input:focus {
  outline: none;
  border-color: rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.25);
  box-shadow: 0 4px 15px rgba(255, 255, 255, 0.1);
}

.input-icon {
  position: absolute;
  left: 1rem;
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.2rem;
  pointer-events: none;
}

.toggle-password {
  position: absolute;
  right: 1rem;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  font-size: 1.2rem;
  transition: color 0.3s ease;
}

.toggle-password:hover {
  color: white;
}

/* Form Extras */
.form-extras {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
}

.remember-checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255, 255, 255, 0.9);
  cursor: pointer;
}

.remember-checkbox input {
  cursor: pointer;
}

.forgot-link {
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  transition: color 0.3s ease;
}

.forgot-link:hover {
  color: white;
  text-decoration: underline;
}

/* Glass Buttons */
.glass-btn {
  padding: 1rem 2rem;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 15px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.glass-btn.primary {
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(10px);
  color: white;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.glass-btn.primary:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.35);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.glass-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Alerts */
.alert-glass {
  padding: 1rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
  backdrop-filter: blur(10px);
}

.alert-glass.error {
  background: rgba(239, 68, 68, 0.25);
  border: 1px solid rgba(239, 68, 68, 0.4);
  color: #fee;
}

.alert-glass.success {
  background: rgba(34, 197, 94, 0.25);
  border: 1px solid rgba(34, 197, 94, 0.4);
  color: #efe;
}

/* Social Section */
.social-divider {
  text-align: center;
  margin: 1.5rem 0 1rem;
  position: relative;
}

.social-divider::before,
.social-divider::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 40%;
  height: 1px;
  background: rgba(255, 255, 255, 0.3);
}

.social-divider::before { left: 0; }
.social-divider::after { right: 0; }

.social-divider span {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.85rem;
  background: transparent;
  padding: 0 1rem;
}

.social-buttons {
  display: flex;
  justify-content: center;
  margin-top: 1rem;
}

#google-login-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 44px; /* Align slightly smaller for the icon */
  height: 44px;
  background: transparent; /* Remove background to see the logo */
  border-radius: 50%;
  transition: all 0.3s ease;
}

#google-login-btn:hover {
  transform: translateY(-2px) scale(1.05);
}

.social-btn {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  font-size: 1.3rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.social-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

/* Transitions */
.fade-slide-enter-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 1, 1);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* Verification UI */
.verify-icon {
  font-size: 4rem;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 1rem;
}

.verify-title {
  color: white;
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.verify-text {
  color: rgba(255, 255, 255, 0.85);
  font-size: 0.95rem;
  margin: 0;
}

.verify-text strong {
  color: white;
}

.resend-text {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.btn-link-glass {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: underline;
  text-decoration-color: rgba(255, 255, 255, 0.3);
}

.btn-link-glass:hover:not(:disabled) {
  color: white;
  text-decoration-color: white;
}

.btn-link-glass:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Dark Mode Support */
body.dark-mode .input-group-glass input {
  background: rgba(0, 0, 0, 0.3);
}

body.dark-mode .pill-btn.active,
body.dark-mode .glass-btn.primary {
  background: rgba(80, 181, 255, 0.25);
}

/* Responsive */
@media (max-width: 768px) {
  .sign-in-page {
    padding: 1rem 0 !important;
    align-items: center !important; /* Center vertically in the viewport */
    justify-content: flex-start !important;
  }
  
  .container {
    max-width: 100% !important;
    padding: 0 1rem !important;
  }

  .row {
    flex-direction: column !important; /* Force 1 column, 2 rows */
    align-items: center !important;
    margin: 0 !important;
    width: 100% !important;
  }

  .col-md-6:first-child {
    margin-bottom: 0.5rem !important; /* Move higher */
    padding: 0 !important;
    width: 100% !important;
  }

  .col-md-6 {
    padding: 0 !important;
    width: 100% !important;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .tab-pills {
    width: 100%;
    margin-bottom: 1rem !important;
    padding: 0.25rem !important;
  }

  .pill-btn {
    font-size: 0.85rem;
    padding: 0.6rem 0.5rem;
    white-space: nowrap;
    flex: 1;
  }

  .forms-wrapper {
    min-height: auto;
    width: 100%;
  }
  
  .auth-form {
    padding: 0;
    width: 100% !important;
  }

  .input-group-glass input {
    padding: 0.85rem 0.85rem 0.85rem 2.75rem;
    font-size: 1rem;
    width: 100%;
  }

  .glass-btn {
    padding: 1rem !important;
    width: 100%;
  }
}

@media (max-width: 480px) {
  .pill-btn span {
    display: inline; /* Keep text visible but small */
  }
}
</style>
