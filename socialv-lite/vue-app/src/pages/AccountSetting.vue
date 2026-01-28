<template>
  <div class="container">
    <div class="row">
      <div class="col-lg-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between">
            <div class="header-title">
              <h4 class="card-title">Account Setting</h4>
            </div>
          </div>
          <div class="card-body">
            <div class="acc-edit">
              <form>
                <div class="form-group">
                  <label for="uname" class="form-label">User Name:</label>
                  <input type="text" class="form-control" id="uname" value="Bni@01">
                </div>
                <div class="form-group">
                  <label for="email" class="form-label">Email Id:</label>
                  <input type="email" class="form-control" id="email" value="Bnijohn@gmail.com">
                </div>
                <div class="form-group">
                  <label for="altemail" class="form-label">Alternate Email:</label>
                  <input type="email" class="form-control" id="altemail" value="designtheme@gmail.com">
                </div>
                <div class="form-group">
                  <label class="d-block form-label">Language Known:</label>
                  <div class="form-check form-check-inline">
                    <input type="checkbox" class="form-check-input" id="english" checked="">
                    <label class="form-check-label" for="english">English</label>
                  </div>
                  <div class="form-check form-check-inline">
                    <input type="checkbox" class="form-check-input" id="french" checked="">
                    <label class="form-check-label" for="french">French</label>
                  </div>
                  <div class="form-check form-check-inline">
                    <input type="checkbox" class="form-check-input" id="hindi">
                    <label class="form-check-label" for="hindi">Hindi</label>
                  </div>
                  <div class="form-check form-check-inline">
                    <input type="checkbox" class="form-check-input" id="spanish" checked="">
                    <label class="form-check-label" for="spanish">Spanish</label>
                  </div>
                  <div class="form-check form-check-inline">
                    <input type="checkbox" class="form-check-input" id="arabic">
                    <label class="form-check-label" for="arabic">Arabic</label>
                  </div>
                  <div class="form-check form-check-inline">
                    <input type="checkbox" class="form-check-input" id="italian">
                    <label class="form-check-label" for="italian">Italian</label>
                  </div>
                </div>
                <button type="submit" class="btn btn-primary me-2">Submit</button>
                <button type="reset" class="btn bg-soft-danger">Cancle</button>
              </form>
            </div>
          </div>
        </div>
      </div>
      <div class="col-lg-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between">
            <div class="header-title">
              <h4 class="card-title">Change Password</h4>
            </div>
          </div>
          <div class="card-body">
            <div class="acc-edit">
              <form @submit.prevent="onChangePassword">
                <div class="form-group">
                  <label for="cp-username" class="form-label">Username:</label>
                  <input v-model="pwdData.username" type="text" class="form-control" id="cp-username" required>
                </div>
                <div class="form-group">
                  <label for="cp-email" class="form-label">Email:</label>
                  <input v-model="pwdData.email" type="email" class="form-control" id="cp-email" required>
                </div>
                <div class="form-group">
                  <label for="cp-oldpass" class="form-label">Old Password:</label>
                  <input v-model="pwdData.oldPass" type="password" class="form-control" id="cp-oldpass" required>
                </div>
                <div class="form-group">
                  <label for="cp-newpass" class="form-label">New Password:</label>
                  <input v-model="pwdData.newPassword" type="password" class="form-control" id="cp-newpass" required>
                </div>
                <p v-if="pwdMessage" :class="[pwdError ? 'text-danger' : 'text-success']" class="mt-3 mb-0">
                  {{ pwdMessage }}
                </p>
                <button type="submit" class="btn btn-primary me-2 mt-3" :disabled="pwdLoading">Submit</button>
                <button type="reset" class="btn bg-soft-danger mt-3" @click="resetPwdForm">Cancel</button>
              </form>
            </div>
          </div>
        </div>
      </div>
      <div class="col-lg-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between">
            <div class="header-title">
              <h4 class="card-title">Social Media</h4>
            </div>
          </div>
          <div class="card-body">
            <div class="acc-edit">
              <form>
                <div class="form-group">
                  <label for="facebook" class="form-label">Facebook:</label>
                  <input type="text" class="form-control" id="facebook" value="www.facebook.com">
                </div>
                <div class="form-group">
                  <label for="twitter" class="form-label">Twitter:</label>
                  <input type="text" class="form-control" id="twitter" value="www.twitter.com">
                </div>
                <div class="form-group">
                  <label for="google" class="form-label">Google +:</label>
                  <input type="text" class="form-control" id="google" value="www.google.com">
                </div>
                <div class="form-group">
                  <label for="instagram" class="form-label">Instagram:</label>
                  <input type="text" class="form-control" id="instagram" value="www.instagram.com">
                </div>
                <div class="form-group">
                  <label for="youtube" class="form-label">You Tube:</label>
                  <input type="text" class="form-control" id="youtube" value="www.youtube.com">
                </div>
                <button type="submit" class="btn btn-primary me-2">Submit</button>
                <button type="reset" class="btn bg-soft-danger">Cancle</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { changePassword } from '../api/auth'

export default {
  name: 'AccountSetting',
  data() {
    return {
      pwdData: {
        username: '',
        email: '',
        oldPass: '',
        newPassword: ''
      },
      pwdLoading: false,
      pwdMessage: '',
      pwdError: false
    }
  },
  methods: {
    async onChangePassword() {
      this.pwdLoading = true
      this.pwdMessage = ''
      this.pwdError = false
      try {
        const res = await changePassword(this.pwdData)
        this.pwdMessage = 'Password changed successfully!'
        this.resetPwdForm()
      } catch (err) {
        console.error('Change password failed:', err)
        this.pwdError = true
        this.pwdMessage = err.response?.data?.message || err.message || 'Password change failed. Please try again.'
      } finally {
        this.pwdLoading = false
      }
    },
    resetPwdForm() {
      this.pwdData = {
        username: '',
        email: '',
        oldPass: '',
        newPassword: ''
      }
    }
  }
}
</script>
