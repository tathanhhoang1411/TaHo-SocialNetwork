<template>
  <div class="iq-top-navbar">
    <div class="iq-navbar-custom">
      <nav class="navbar navbar-expand-lg navbar-light p-0">
        <div class="iq-navbar-logo d-flex justify-content-between">
          <a href="#">
            <img src="/assets/images/logo-taho.png" class="img-fluid" alt="TaHo" style="max-height: 40px; width: auto;">
            <span style="color: #0ea5e9; font-weight: 700; font-size: 24px; margin-left: 8px;">TaHo</span>
          </a>
          <div class="iq-menu-bt align-self-center">
            <div class="wrapper-menu">
              <div class="main-circle"><i class="ri-menu-line"></i></div>
            </div>
          </div>
        </div>
        <div class="iq-search-bar device-search">
          <form action="#" class="searchbox">
            <a class="search-link" href="#"><i class="ri-search-line"></i></a>
            <input type="text" class="text search-input" placeholder="Search here...">
          </form>
        </div>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-label="Toggle navigation">
          <i class="ri-menu-3-line"></i>
        </button>
        <div class="collapse navbar-collapse" id="navbarSupportedContent">
          <ul class="navbar-nav  ms-auto navbar-list">
            <li>
              <a href="#" class="  d-flex align-items-center">
                <i class="ri-home-line"></i>
              </a>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="dropdown-toggle" id="group-drop" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"><i class="ri-group-line"></i></a>
              <div class="sub-drop sub-drop-large dropdown-menu" aria-labelledby="group-drop">
                <div class="card shadow-none m-0">
                  <div class="card-header d-flex justify-content-between bg-primary">
                    <div class="header-title">
                      <h5 class="mb-0 text-white">Friend Request</h5>
                    </div>
                    <small class="badge  bg-light text-dark ">{{ friendRequests.length }}</small>
                  </div>
                  <div class="card-body p-0">
                    <div class="iq-friend-request" v-for="req in friendRequests" :key="req.name">
                      <div class="iq-sub-card iq-sub-card-big d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                          <img class="avatar-40 rounded" :src="req.img" alt="">
                          <div class="ms-3">
                            <h6 class="mb-0 ">{{ req.name }}</h6>
                            <p class="mb-0">{{ req.friends }}</p>
                          </div>
                        </div>
                        <div class="d-flex align-items-center">
                          <a href="javascript:void();" class="me-3 btn btn-primary rounded">Confirm</a>
                          <a href="javascript:void();" class="me-3 btn btn-secondary rounded">Delete Request</a>
                        </div>
                      </div>
                    </div>
                    <div class="text-center">
                      <a href="#" class=" btn text-primary">View More Request</a>
                    </div>
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="search-toggle   dropdown-toggle" id="notification-drop" data-bs-toggle="dropdown">
                <i class="ri-notification-4-line"></i>
              </a>
              <div class="sub-drop dropdown-menu" aria-labelledby="notification-drop">
                <div class="card shadow-none m-0">
                  <div class="card-header d-flex justify-content-between bg-primary">
                    <div class="header-title bg-primary">
                      <h5 class="mb-0 text-white">All Notifications</h5>
                    </div>
                    <small class="badge  bg-light text-dark">{{ notifications.length }}</small>
                  </div>
                  <div class="card-body p-0">
                    <a v-for="n in notifications" href="#" class="iq-sub-card" :key="n.title">
                      <div class="d-flex align-items-center">
                        <div class="">
                          <img class="avatar-40 rounded" :src="n.img" alt="">
                        </div>
                        <div class="ms-3 w-100">
                          <h6 class="mb-0 ">{{ n.title }}</h6>
                          <div class="d-flex justify-content-between align-items-center">
                            <p class="mb-0">{{ n.label }}</p>
                            <small class="float-right font-size-12">{{ n.time }}</small>
                          </div>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="dropdown-toggle" id="mail-drop" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                <i class="ri-mail-line"></i>
              </a>
              <div class="sub-drop dropdown-menu" aria-labelledby="mail-drop">
                <div class="card shadow-none m-0">
                  <div class="card-header d-flex justify-content-between bg-primary">
                    <div class="header-title bg-primary">
                      <h5 class="mb-0 text-white">All Message</h5>
                    </div>
                    <small class="badge bg-light text-dark">{{ messages.length }}</small>
                  </div>
                  <div class="card-body p-0 ">
                    <a v-for="m in messages" href="#" class="iq-sub-card" :key="m.title">
                      <div class="d-flex align-items-center">
                        <div class="">
                          <img class="avatar-40 rounded" :src="m.img" alt="">
                        </div>
                        <div class="ms-3 w-100">
                          <h6 class="mb-0 ">{{ m.title }}</h6>
                          <small class="float-left font-size-12">{{ m.date }}</small>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="   d-flex align-items-center dropdown-toggle" id="drop-down-arrow" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                <img src="/assets/images/user/1.jpg" class="img-fluid rounded-circle me-3" alt="user">
                <div class="caption">
                  <h6 class="mb-0 line-height">Bni Cyst</h6>
                </div>
              </a>
              <div class="sub-drop dropdown-menu caption-menu" aria-labelledby="drop-down-arrow">
                <div class="card shadow-none m-0">
                  <div class="card-header  bg-primary">
                    <div class="header-title">
                      <h5 class="mb-0 text-white">Hello Bni Cyst</h5>
                      <span class="text-white font-size-12">Available</span>
                    </div>
                  </div>
                  <div class="card-body p-0 ">
                    <a href="javascript:void(0)" @click="openRoute('/profile')" class="iq-sub-card iq-bg-primary-hover">
                      <div class="d-flex align-items-center">
                        <div class="rounded card-icon bg-soft-primary">
                          <i class="ri-file-user-line"></i>
                        </div>
                        <div class="ms-3">
                          <h6 class="mb-0 ">My Profile</h6>
                          <p class="mb-0 font-size-12">View personal profile details.</p>
                        </div>
                      </div>
                    </a>
                    <a href="javascript:void(0)" @click="openRoute('/profile/edit')" class="iq-sub-card iq-bg-warning-hover">
                      <div class="d-flex align-items-center">
                        <div class="rounded card-icon bg-soft-warning">
                          <i class="ri-profile-line"></i>
                        </div>
                        <div class="ms-3">
                          <h6 class="mb-0 ">Edit Profile</h6>
                          <p class="mb-0 font-size-12">Modify your personal details.</p>
                        </div>
                      </div>
                    </a>
                    <a href="javascript:void(0)" @click="openRoute('/account-setting')" class="iq-sub-card iq-bg-info-hover">
                      <div class="d-flex align-items-center">
                        <div class="rounded card-icon bg-soft-info">
                          <i class="ri-account-box-line"></i>
                        </div>
                        <div class="ms-3">
                          <h6 class="mb-0 ">Account settings</h6>
                          <p class="mb-0 font-size-12">Manage your account parameters.</p>
                        </div>
                      </div>
                    </a>
                    <a href="javascript:void(0)" @click="openRoute('/privacy-setting')" class="iq-sub-card iq-bg-danger-hover">
                      <div class="d-flex align-items-center">
                        <div class="rounded card-icon bg-soft-danger">
                          <i class="ri-lock-line"></i>
                        </div>
                        <div class="ms-3">
                          <h6 class="mb-0 ">Privacy Settings</h6>
                          <p class="mb-0 font-size-12">Control your privacy parameters.</p>
                        </div>
                      </div>
                    </a>
                    <div class="d-inline-block w-100 text-center p-3">
                    <a class="btn btn-primary iq-sign-btn" href="javascript:void(0)" @click="logout" role="button">Sign out<i class="ri-login-box-line ms-2"></i></a>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TopNavbar',
  data() {
    return {
      friendRequests: [
        { img: '/assets/images/user/01.jpg', name: 'Jaques Amole', friends: '40 friends' },
        { img: '/assets/images/user/02.jpg', name: 'Lucy Tania', friends: '12 friends' },
        { img: '/assets/images/user/03.jpg', name: 'Manny Petty', friends: '3 friends' },
        { img: '/assets/images/user/04.jpg', name: 'Marsha Mello', friends: '15 friends' }
      ],
      notifications: [
        { img: '/assets/images/user/01.jpg', title: 'Emma Watson Bni', label: '95 MB', time: 'Just Now' },
        { img: '/assets/images/user/02.jpg', title: 'New customer is join', label: 'Cyst Bni', time: '5 days ago' },
        { img: '/assets/images/user/03.jpg', title: 'Two customer is left', label: 'Cyst Bni', time: '2 days ago' },
        { img: '/assets/images/user/04.jpg', title: 'New Mail from Fenny', label: 'Cyst Bni', time: '3 days ago' }
      ],
      messages: [
        { img: '/assets/images/user/01.jpg', title: 'Bni Emma Watson', date: '13 Jun' },
        { img: '/assets/images/user/02.jpg', title: 'Lorem Ipsum Watson', date: '20 Apr' },
        { img: '/assets/images/user/03.jpg', title: 'Why do we use it?', date: '30 Jun' },
        { img: '/assets/images/user/04.jpg', title: 'Variations Passages', date: '12 Sep' },
        { img: '/assets/images/user/05.jpg', title: 'Lorem Ipsum generators', date: '5 Dec' }
      ]
    }
  },
  methods: {
    openRoute(path) {
      this.$router.push(path)
    },
    logout() {
      localStorage.removeItem('token')
      localStorage.removeItem('encryptedCredentials')
      this.$router.push('/login')
    }
  }
}
</script>
