<template>
  <div class="container">
    <div class="row">
      <div class="col-lg-12">
        <div class="card">
          <div class="card-body p-0">
            <div class="iq-edit-list">
              <ul class="iq-edit-profile row nav nav-pills">
                <li class="col-md-3 p-0">
                  <a class="nav-link active" data-bs-toggle="pill" href="#personal-information">
                    Personal Information
                  </a>
                </li>
                <li class="col-md-3 p-0">
                  <a class="nav-link" data-bs-toggle="pill" href="#chang-pwd">
                    Change Password
                  </a>
                </li>
                <li class="col-md-3 p-0">
                  <a class="nav-link" data-bs-toggle="pill" href="#emailandsms">
                    Email and SMS
                  </a>
                </li>
                <li class="col-md-3 p-0">
                  <a class="nav-link" data-bs-toggle="pill" href="#manage-contact">
                    Manage Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div class="col-lg-12">
        <div class="iq-edit-list-data">
          <div class="tab-content">
            <div class="tab-pane fade active show" id="personal-information" role="tabpanel">
              <div class="card">
                <div class="card-header d-flex justify-content-between">
                  <div class="header-title">
                    <h4 class="card-title">Personal Information</h4>
                  </div>
                </div>
                <div class="card-body">
                  <form @submit.prevent="onSubmit">
                    <div class="form-group row align-items-center">
                      <div class="col-md-12">
                        <div class="profile-img-edit">
                           <img class="iq-profile-pic" :src="getAvatarUrl" alt="profile-pic">
                          <div class="p-image">
                            <i class="ri-pencil-line iq-upload-button text-white"></i>
                            <input class="iq-file-upload" type="file" accept="image/*" @change="handleFileUpload" />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class=" row align-items-center">
                      <div class="form-group col-sm-6">
                        <label for="fname" class="form-label">First Name:</label>
                        <input v-model="user.firstName" type="text" class="form-control" id="fname" placeholder="">
                      </div>
                      <div class="form-group col-sm-6">
                        <label for="lname" class="form-label">Last Name:</label>
                        <input v-model="user.lastName" type="text" class="form-control" id="lname" placeholder="">
                      </div>
                      <div class="form-group col-sm-6">
                        <label for="uname" class="form-label">User Name:</label>
                        <input v-model="user.username" type="text" class="form-control" id="uname" placeholder="" readonly>
                      </div>
                      <div class="form-group col-sm-6">
                        <label class="form-label d-block">Gender:</label>
                        <div class="form-check form-check-inline">
                          <input class="form-check-input" type="radio" name="gender" id="genderMale" :value="2" v-model="user.gender">
                          <label class="form-check-label" for="genderMale"> Male</label>
                        </div>
                        <div class="form-check form-check-inline">
                          <input class="form-check-input" type="radio" name="gender" id="genderFemale" :value="1" v-model="user.gender">
                          <label class="form-check-label" for="genderFemale">Female</label>
                        </div>
                        <div class="form-check form-check-inline">
                          <input class="form-check-input" type="radio" name="gender" id="genderOther" :value="3" v-model="user.gender">
                          <label class="form-check-label" for="genderOther">Other</label>
                        </div>
                      </div>
                      <div class="form-group col-sm-6">
                        <label for="dob" class="form-label">Date Of Birth:</label>
                        <input v-model="user.dob" class="form-control" id="dob" type="date">
                      </div>
                      <div class="form-group col-sm-6">
                        <label class="form-label">Marital Status:</label>
                        <select v-model="user.material" class="form-select" aria-label="Default select example">
                          <option :value="0">Chưa xác định</option>
                          <option :value="1">Độc thân</option>
                          <option :value="2">Đã kết hôn</option>
                        </select>
                      </div>
                      <div class="form-group col-sm-6">
                        <label class="form-label">Country Code:</label>
                        <input v-model="user.countryCode" type="number" class="form-control" placeholder="Country Code">
                      </div>
                      <div class="form-group col-sm-6">
                        <label class="form-label">Phone:</label>
                        <input v-model="user.phone" type="text" class="form-control" placeholder="0912345678">
                      </div>
                      <div class="form-group col-sm-12">
                        <label class="form-label">Bio:</label>
                        <textarea v-model="user.bio" class="form-control" rows="3" placeholder="Giới thiệu bản thân"></textarea>
                      </div>
                      <div class="form-group col-sm-12">
                        <label class="form-label">Address:</label>
                        <textarea v-model="user.address" class="form-control" name="address" rows="5" style="line-height: 22px;"></textarea>
                      </div>
                    </div>
                    <button type="submit" class="btn btn-primary me-2" :disabled="submitLoading">
                        {{ submitLoading ? 'Saving...' : 'Submit' }}
                    </button>
                    <button type="reset" class="btn bg-soft-danger">Cancel</button>
                  </form>
                </div>
              </div>
            </div>
            <div class="tab-pane fade" id="chang-pwd" role="tabpanel">
              <div class="card">
                <div class="card-header d-flex justify-content-between">
                  <div class="iq-header-title">
                    <h4 class="card-title">Change Password</h4>
                  </div>
                </div>
                <div class="card-body">
                <div class="card-body">
                  <form @submit.prevent="onChangePassword">
                    <div class="form-group">
                      <label for="cpass" class="form-label">Current Password:</label>
                      <a href="#" class="float-end">Forgot Password</a>
                      <div class="input-group">
                        <input :type="showOldPass ? 'text' : 'password'" v-model="pwdData.oldPass" class="form-control" id="cpass" required>
                        <span class="input-group-text" @click="showOldPass = !showOldPass" style="cursor: pointer">
                          <i :class="showOldPass ? 'ri-eye-line' : 'ri-eye-off-line'"></i>
                        </span>
                      </div>
                    </div>
                    <div class="form-group">
                      <label for="npass" class="form-label">New Password:</label>
                      <div class="input-group">
                        <input :type="showNewPass ? 'text' : 'password'" v-model="pwdData.newPassword" class="form-control" id="npass" required>
                        <span class="input-group-text" @click="showNewPass = !showNewPass" style="cursor: pointer">
                          <i :class="showNewPass ? 'ri-eye-line' : 'ri-eye-off-line'"></i>
                        </span>
                      </div>
                    </div>
                    <div class="form-group">
                      <label for="vpass" class="form-label">Verify Password:</label>
                      <div class="input-group">
                        <input :type="showVerifyPass ? 'text' : 'password'" v-model="pwdData.verifyPassword" class="form-control" id="vpass" required>
                        <span class="input-group-text" @click="showVerifyPass = !showVerifyPass" style="cursor: pointer">
                          <i :class="showVerifyPass ? 'ri-eye-line' : 'ri-eye-off-line'"></i>
                        </span>
                      </div>
                    </div>
                    <button type="submit" class="btn btn-primary me-2" :disabled="pwdLoading">
                        {{ pwdLoading ? 'Submitting...' : 'Submit' }}
                    </button>
                    <button type="reset" class="btn bg-soft-danger">Cancel</button>
                  </form>
                </div>
                </div>
              </div>
            </div>
            <div class="tab-pane fade" id="emailandsms" role="tabpanel">
              <div class="card">
                <div class="card-header d-flex justify-content-between">
                  <div class="header-title">
                    <h4 class="card-title">Email and SMS</h4>
                  </div>
                </div>
                <div class="card-body">
                  <form>
                    <div class="form-group row align-items-center">
                      <label class="col-md-3" for="emailnotification">Email Notification:</label>
                      <div class="col-md-9 form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="flexSwitchCheckChecked11" checked>
                        <label class="form-check-label" for="flexSwitchCheckChecked11">Checked switch checkbox
                          input</label>
                      </div>
                    </div>
                    <div class="form-group row align-items-center">
                      <label class="col-md-3" for="smsnotification">SMS Notification:</label>
                      <div class="col-md-9 form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="flexSwitchCheckChecked12" checked>
                        <label class="form-check-label" for="flexSwitchCheckChecked12">Checked switch checkbox
                          input</label>
                      </div>
                    </div>
                    <div class="form-group row align-items-center">
                      <label class="col-md-3" for="npass">When To Email</label>
                      <div class="col-md-9">
                        <div class="form-check">
                          <input class="form-check-input" type="checkbox" value="" id="flexCheckDefault12">
                          <label class="form-check-label" for="flexCheckDefault12">
                            You have new notifications.
                          </label>
                        </div>
                        <div class="form-check d-block">
                          <input class="form-check-input" type="checkbox" value="" id="email02">
                          <label class="form-check-label" for="email02">You're sent a direct message</label>
                        </div>
                        <div class="form-check d-block">
                          <input type="checkbox" class="form-check-input" id="email03" checked="">
                          <label class="form-check-label" for="email03">Someone adds you as a connection</label>
                        </div>
                      </div>
                    </div>
                    <div class="form-group row align-items-center">
                      <label class="col-md-3" for="npass">When To Escalate Emails</label>
                      <div class="col-md-9">
                        <div class="form-check">
                          <input class="form-check-input" type="checkbox" value="" id="email04">
                          <label class="form-check-label" for="email04">
                            Upon new order.
                          </label>
                        </div>
                        <div class="form-check d-block">
                          <input class="form-check-input" type="checkbox" value="" id="email05">
                          <label class="form-check-label" for="email05">New membership approval</label>
                        </div>
                        <div class="form-check d-block">
                          <input type="checkbox" class="form-check-input" id="email06" checked="">
                          <label class="form-check-label" for="email06">Member registration</label>
                        </div>
                      </div>
                    </div>
                    <button type="submit" class="btn btn-primary me-2">Submit</button>
                    <button type="reset" class="btn bg-soft-danger">Cancle</button>
                  </form>
                </div>
              </div>
            </div>
            <div class="tab-pane fade" id="manage-contact" role="tabpanel">
              <div class="card">
                <div class="card-header d-flex justify-content-between">
                  <div class="header-title">
                    <h4 class="card-title">Manage Contact</h4>
                  </div>
                </div>
                <div class="card-body">
                  <form @submit.prevent="onSubmit">
                    <div class="form-group">
                      <label for="cno" class="form-label">Contact Number:</label>
                      <input v-model="user.phone" type="text" class="form-control" id="cno" placeholder="Contact Number">
                    </div>
                    <div class="form-group">
                      <label for="email" class="form-label">Email:</label>
                      <input v-model="user.email" type="text" class="form-control" id="email" placeholder="email@example.com">
                    </div>
                    <div class="form-group">
                      <label for="url" class="form-label">Url:</label>
                      <input type="text" class="form-control" id="url" value="https://getbootstrap.com">
                    </div>
                    <button type="submit" class="btn btn-primary me-2" :disabled="submitLoading">
                        {{ submitLoading ? 'Saving...' : 'Submit' }}
                    </button>
                    <button type="reset" class="btn bg-soft-danger">Cancel</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getUserProfile, updateUserProfile, uploadAvatar, changePassword } from '../api/auth'
import { getAvatar } from '../utils/avatar'

export default {
  name: 'EditProfile',
  data() {
    return {
      user: {
        id: null,
        firstName: '',
        lastName: '',
        username: '',
        gender: 0,
        dob: '',
        material: 0,
        countryCode: 0,
        address: '',
        bio: '',
        phone: '',
        email: '',
        avatar: ''
      },
      avatarFile: null,
      loading: false,
      submitLoading: false,
      // Password Change Data
      pwdData: {
        oldPass: '',
        newPassword: '',
        verifyPassword: ''
      },
      pwdLoading: false,
      showOldPass: false,
      showNewPass: false,
      showVerifyPass: false
    }
  },
  mounted() {
    this.fetchUserProfile()
  },
  computed: {
      isMe() {
          if (!this.user || !this.currentUserId) return true
          return String(this.user.userId || this.user.id) === String(this.currentUserId)
      },
      getAvatarUrl() {
          return getAvatar(this.user.id, this.user.avatar)
      }
    },
  methods: {
    handleFileUpload(event) {
      this.avatarFile = event.target.files[0]
      // Optional: Preview functionality could be added here
      if (this.avatarFile) {
        // Update the image src to show preview instantly if desired, 
        // but for now we just store the file for submission.
        const reader = new FileReader()
        reader.onload = (e) => {
            const img = document.querySelector('.iq-profile-pic')
            if (img) img.src = e.target.result
        }
        reader.readAsDataURL(this.avatarFile)
      }
    },
    parseJwt(token) {
      try {
        const base64Url = token.split('.')[1]
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
        }).join(''))
        return JSON.parse(jsonPayload)
      } catch (e) {
        return null
      }
    },
    async fetchUserProfile() {
      const token = localStorage.getItem('token')
      if (!token) return

      const decoded = this.parseJwt(token)
      const userId = decoded.id || decoded.userId || decoded.sub || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
      
      // Try to get email from token since SearchUser API doesn't seem to return it
      let email = decoded.email || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || ''
      
      // Fallback: Try to get from encryptedCredentials in localStorage
      if (!email) {
          const encrypted = localStorage.getItem('encryptedCredentials')
          if (encrypted) {
              try {
                  const creds = JSON.parse(atob(encrypted))
                  if (creds.email) email = creds.email
              } catch (e) { /* ignore */ }
          }
      }
      
      this.user.email = email

      if (userId) {
        this.loading = true
        try {
          const res = await getUserProfile(userId)
          if (res && res.success && res.data) {
             const data = res.data
             this.user.id = data.userId
             this.user.firstName = data.firstName || ''
             this.user.lastName = data.lastName || ''
             this.user.username = data.username || ''
             this.user.dob = data.birthDate ? data.birthDate.split('T')[0] : ''
             this.user.address = data.address || ''
             this.user.bio = data.bio || ''
             this.user.phone = data.phone || ''
             if (data.email) this.user.email = data.email
             
             // Enums
             this.user.gender = data.gender // 1=FeMale, 2=Male, 3=Other
             this.user.material = Number(data.material) // 1=Single, 2=Married
             this.user.countryCode = data.countryCode || 0
             this.user.avatar = data.avatar || ''
          }
        } catch (err) {
          console.error('Failed to fetch profile:', err)
        } finally {
          this.loading = false
        }
      }
    },
    async onSubmit() {
      this.submitLoading = true
      try {
        // 1. Check and upload avatar first if exists
        if (this.avatarFile) {
            if (!this.user.email) {
                alert('Email is required for avatar upload. Please ensure your email is set.')
                // Depending on requirements, we might stop here or continue.
                // Assuming we should stop if API requires email.
                this.submitLoading = false
                return
            }
            const formData = new FormData()
            formData.append('Avatar', this.avatarFile)
            formData.append('requestEmail', this.user.email)
            
            console.log('Uploading avatar...')
            await uploadAvatar(formData)
            console.log('Avatar upload successful')
        }

        // 2. Update user info
        const payload = {
          userId: this.user.id,
          firstName: this.user.firstName,
          lastName: this.user.lastName,
          address: this.user.address,
          bio: this.user.bio,
          birthDate: this.user.dob,
          material: Number(this.user.material),
          gender: Number(this.user.gender),
          countryCode: Number(this.user.countryCode),
          phone: this.user.phone,
          email: this.user.email
        }
        
        console.log('Updating profile with payload (camelCase):', payload)
        const res = await updateUserProfile(payload)
        
        if (res && res.success) {
           alert('Cập nhật thông tin thành công!')
        } else {
           alert(res.message || 'Cập nhật thông tin thất bại.')
        }
      } catch (err) {
        console.error('Update failed:', err)
        alert('Có lỗi xảy ra khi cập nhật (Avatar hoặc Thông tin).')
      } finally {
        this.submitLoading = false
      }
    },
    async onChangePassword() {
      // Validate
      if (this.pwdData.newPassword !== this.pwdData.verifyPassword) {
          alert('Mật khẩu mới và xác nhận mật khẩu không khớp.')
          return
      }
      if (!this.user.username || !this.user.email) {
          alert('Thiếu thông tin username hoặc email. Vui lòng tải lại trang.')
          return
      }

      this.pwdLoading = true
      try {
        const payload = {
            username: this.user.username,
            email: this.user.email,
            oldPass: this.pwdData.oldPass,
            newPassword: this.pwdData.newPassword
        }
        const res = await changePassword(payload)
        // API usually returns success msg
        alert(res.message || 'Đổi mật khẩu thành công!')
        
        // Reset form
        this.pwdData.oldPass = ''
        this.pwdData.newPassword = ''
        this.pwdData.verifyPassword = ''
      } catch (err) {
        console.error('Change password error:', err)
        alert(err.response?.data?.message || 'Đổi mật khẩu thất bại.')
      } finally {
        this.pwdLoading = false
      }
    }
  }
}
</script>
