const { createApp } = Vue;

const SidebarMenu = {
  name: 'SidebarMenu',
  template: `
    <div class="iq-sidebar  sidebar-default ">
      <div id="sidebar-scrollbar">
        <nav class="iq-sidebar-menu">
          <ul id="iq-sidebar-toggle" class="iq-menu">
            <li class="active">
              <a href="../dashboard/index.html" class=" "> 
                <i class="las la-newspaper"></i><span>Newsfeed</span>
              </a>
            </li>
            <li class="">
              <a href="../app/profile.html" class=" ">
                <i class="las la-user"></i><span>Profile</span>
              </a>
            </li>
            <li class="">
              <a href="../app/group.html" class=" ">
                <i class="las la-users"></i><span>Group</span>
              </a>
            </li>
            <li class=" ">
              <a href="../app/todo.html" class=" ">
                <i class="las la-check-circle"></i><span>Todo</span>
              </a>
            </li>
            <li class=" ">
              <a href="../dashboard/calendar.html" class=" ">
                <i class="las la-calendar"></i><span>Calendar</span>
              </a>
            </li>
            <li class=" ">
              <a href="#mailbox" data-bs-toggle="collapse" class="  collapsed" aria-expanded="false">
                <i class="ri-mail-line"></i><span>Email</span><i class="ri-arrow-right-s-line iq-arrow-right"></i>
              </a>
              <ul id="mailbox" class="iq-submenu collapse" data-bs-parent="#iq-sidebar-toggle">
                <li class="">
                  <a href="../app/email.html"><i class="  ri-inbox-line"></i>Inbox</a>
                </li>
                <li class="">
                  <a href="../app/email-compose.html"><i class="ri-edit-line"></i>Email Compose</a>
                </li>
              </ul>
            </li>
            <li class="">
              <a href="#ui-elements" data-bs-toggle="collapse" class="  collapsed" aria-expanded="false"><i class="ri-focus-2-line"></i><span>Ui-Elements</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
              <ul id="ui-elements" class="iq-submenu collapse" data-bs-parent="#iq-sidebar-toggle">
                <li class="">
                  <a href="#ui-kit"  data-bs-toggle="collapse" class="  collapsed" aria-expanded="false"><i class="ri-pencil-ruler-line"></i><span>UI Kit</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                  <ul id="ui-kit" class="iq-submenu collapse" data-bs-parent="#ui-elements">
                    <li class="">
                      <a href="../dashboard/ui-color.html"><i class="ri-font-color"></i>Colors</a>
                    </li>
                    <li class=" ">
                      <a href="../dashboard/ui-typography.html"><i class="ri-text"></i>Typography</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-alerts.html"><i class="ri-alert-line"></i>Alerts</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-badges.html"><i class="ri-building-3-line"></i>Badges</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-breadcrumb.html"><i class="ri-menu-2-line"></i>Breadcrumb</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-buttons.html"><i class="ri-checkbox-blank-line"></i>Buttons</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-cards.html"><i class="ri-bank-card-line"></i>Cards</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-carousel.html"><i class="ri-slideshow-line"></i>Carousel</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-embed-video.html"><i class="ri-slideshow-2-line"></i>Video</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-grid.html"><i class="ri-grid-line"></i>Grid</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-images.html"><i class="ri-image-line"></i>Images</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-list-group.html"><i class="ri-file-list-3-line"></i>list Group</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-modal.html"><i class="ri-stop-mini-line"></i>Modal</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-notifications.html"><i class="ri-notification-line"></i>Notifications</a>
                    </li>
                    <li class="">
                      <a href="ui-pagination.html"><i class="ri-pages-line"></i>Pagination</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-popovers.html"><i class="ri-folder-shield-2-line"></i>Popovers</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-progressbars.html"><i class="ri-battery-low-line"></i>Progressbars</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-tabs.html"><i class="ri-database-line"></i>Tabs</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/ui-tooltips.html"><i class="ri-record-mail-line"></i>Tooltips</a>
                    </li>
                  </ul>
                </li>
                <li class="">
                  <a href="#forms" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-profile-line"></i><span>Forms</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                  <ul id="forms" class="iq-submenu collapse" data-bs-parent="#ui-elements">
                    <li class="">
                      <a href="../dashboard/form-layout.html"><i class="ri-tablet-line"></i>Form Elements</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/form-validation.html"><i class="ri-device-line"></i>Form Validation</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/form-switch.html"><i class="ri-toggle-line"></i>Form Switch</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/form-chechbox.html"><i class="ri-checkbox-line"></i>Form Checkbox</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/form-radio.html"><i class="ri-radio-button-line"></i>Form Radio</a>
                    </li>
                  </ul>
                </li>
                <li class="">
                  <a href="#wizard-form" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-archive-drawer-line"></i><span>Forms Wizard</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                  <ul id="wizard-form" class="iq-submenu collapse" data-bs-parent="#ui-elements">
                    <li class="">
                      <a href="../dashboard/form-wizard.html"><i class="ri-clockwise-line"></i>Simple Wizard</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/form-wizard-validate.html"><i class="ri-clockwise-2-line"></i>Validate Wizard</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/form-wizard-vertical.html"><i class="ri-anticlockwise-line"></i>Vertical Wizard</a>
                    </li>
                  </ul>
                </li>
                <li class="">
                  <a href="#tables" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-table-line"></i><span>Table</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                  <ul id="tables" class="iq-submenu collapse" data-bs-parent="#ui-elements">
                    <li class="">
                      <a href="../dashboard/tables-basic.html"><i class="ri-table-line"></i>Basic Tables</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/data-table.html"><i class="ri-database-line"></i>Data Table</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/table-editable.html"><i class="ri-refund-line"></i>Editable Table</a>
                    </li>
                  </ul>
                </li>
                <li class="">
                  <a href="#icons" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-list-check"></i><span>Icons</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                  <ul id="icons" class="iq-submenu collapse" data-bs-parent="#ui-elements">
                    <li class="">
                      <a href="../dashboard/icon-fontawesome-5.html"><i class="ri-facebook-fill"></i>Font Awesome 5</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/icon-lineawesome.html"><i class="ri-keynote-line"></i>line Awesome</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/icon-remixicon.html"><i class="ri-remixicon-line"></i>Remixicon</a>
                    </li>
                  </ul>
                </li>
              </ul>
            </li>
            <li class="">
              <a href="#pages" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-pages-line"></i><span>Pages</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
              <ul id="pages" class="iq-submenu collapse" data-bs-parent="#iq-sidebar-toggle">
                <li class="">
                  <a href="#authentication" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-pages-line"></i><span>Authentication</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                  <ul id="authentication" class="iq-submenu collapse" data-bs-parent="#pages">
                    <li class="">
                      <a href="../dashboard/sign-in.html"><i class="ri-login-box-line"></i>Login</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/sign-up.html"><i class="ri-login-circle-line"></i>Register</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-recoverpw.html"><i class="ri-record-mail-line"></i>Recover Password</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-confirm-mail.html"><i class="ri-file-code-line"></i>Confirm Mail</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-lock-screen.html"><i class="ri-lock-line"></i>Lock Screen</a>
                    </li>
                  </ul>
                </li>
                <li class="">
                  <a href="#extra-pages" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-pantone-line"></i><span>Extra Pages</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                  <ul id="extra-pages" class="iq-submenu collapse" data-bs-parent="#pages">
                    <li class="">
                      <a href="../dashboard/pages-timeline.html"><i class="ri-map-pin-time-line"></i>Timeline</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-invoice.html"><i class="ri-question-answer-line"></i>Invoice</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/blank-page.html"><i class="ri-invision-line"></i>Blank Page</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-error.html"><i class="ri-error-warning-line"></i>Error 404</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-error-500.html"><i class="ri-error-warning-line"></i>Error 500</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-pricing.html"><i class="ri-price-tag-line"></i>Pricing</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-pricing-one.html"><i class="ri-price-tag-2-line"></i>Pricing 1</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-maintenance.html"><i class="ri-archive-line"></i>Maintenance</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-comingsoon.html"><i class="ri-mastercard-line"></i>Coming Soon</a>
                    </li>
                    <li class="">
                      <a href="../dashboard/pages-faq.html"><i class="ri-compasses-line"></i>Faq</a>
                    </li>
                  </ul>
                </li>
              </ul>
            </li>
          </ul>
        </nav>
        <div class="p-5"></div>
      </div>
    </div>
  `
};

const TopNavbar = {
  name: 'TopNavbar',
  template: `
    <div class="iq-top-navbar">
      <div class="iq-navbar-custom">
        <nav class="navbar navbar-expand-lg navbar-light p-0">
          <div class="iq-navbar-logo d-flex justify-content-between">
            <a href="../dashboard/index.html">
              <img src="../assets/images/logo.png" class="img-fluid" alt="">
              <span>SocialV</span>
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
                <a href="../dashboard/index.html" class="  d-flex align-items-center">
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
                      <small class="badge  bg-light text-dark ">4</small>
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
                      <small class="badge  bg-light text-dark">{{ unreadCount }}</small>
                    </div>
                    <div class="card-body p-0">
                      <a v-for="n in notifications" href="#" class="iq-sub-card" :key="n.id" :class="{'bg-soft-primary': !n.isRead}">
                        <div class="d-flex align-items-center">
                          <div class="">
                            <img class="avatar-40 rounded" :src="resolveAvatar(n.senderAvatar)" alt="">
                          </div>
                          <div class="ms-3 w-100">
                            <h6 class="mb-0 ">{{ n.senderName }}</h6>
                            <div class="d-flex justify-content-between align-items-center">
                              <p class="mb-0">{{ n.message }}</p>
                              <small class="float-right font-size-12">{{ formatTime(n.createdAt) }}</small>
                            </div>
                          </div>
                        </div>
                      </a>
                      <div class="text-center p-2" v-if="notifications.length === 0">
                        <small>No notifications found</small>
                      </div>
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
                  <img src="../assets/images/user/1.jpg" class="img-fluid rounded-circle me-3" alt="user">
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
                      <a href="../app/profile.html" class="iq-sub-card iq-bg-primary-hover">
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
                      <a href="../app/profile-edit.html" class="iq-sub-card iq-bg-warning-hover">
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
                      <a href="../app/account-setting.html" class="iq-sub-card iq-bg-info-hover">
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
                      <a href="../app/privacy-setting.html" class="iq-sub-card iq-bg-danger-hover">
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
                        <a class="btn btn-primary iq-sign-btn" href="../dashboard/sign-in.html" role="button">Sign out<i class="ri-login-box-line ms-2"></i></a>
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
  `,
  data() {
    return {
      friendRequests: [
        { img: '../assets/images/user/01.jpg', name: 'Jaques Amole', friends: '40 friends' },
        { img: '../assets/images/user/02.jpg', name: 'Lucy Tania', friends: '12 friends' },
        { img: '../assets/images/user/03.jpg', name: 'Manny Petty', friends: '3 friends' },
        { img: '../assets/images/user/04.jpg', name: 'Marsha Mello', friends: '15 friends' }
      ],
      notifications: [],
      unreadCount: 0,
      messages: [
        { img: '../assets/images/user/01.jpg', title: 'Bni Emma Watson', date: '13 Jun' },
        { img: '../assets/images/user/02.jpg', title: 'Lorem Ipsum Watson', date: '20 Apr' },
        { img: '../assets/images/user/03.jpg', title: 'Why do we use it?', date: '30 Jun' },
        { img: '../assets/images/user/04.jpg', title: 'Variations Passages', date: '12 Sep' },
        { img: '../assets/images/user/05.jpg', title: 'Lorem Ipsum generators', date: '5 Dec' }
      ]
    };
  },
  mounted() {
    this.fetchNotifications();
  },
  methods: {
    async fetchNotifications() {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const response = await fetch('https://localhost:5001/api/Notification?skip=0&take=10', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const result = await response.json();
          this.notifications = result.data;
          this.unreadCount = result.unreadCount;
        } else {
          console.error("Failed to fetch notifications");
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    },
    resolveAvatar(path) {
      if (!path) return '../assets/images/user/01.jpg'; // default
      if (path.startsWith('http') || path.startsWith('data:')) return path;
      return `https://localhost:5001/${path}`; // Assuming backend hosts static files or adjustments needed
    },
    formatTime(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      const now = new Date();
      const seconds = Math.floor((now - date) / 1000);

      let interval = seconds / 31536000;
      if (interval > 1) return Math.floor(interval) + " years ago";
      interval = seconds / 2592000;
      if (interval > 1) return Math.floor(interval) + " months ago";
      interval = seconds / 86400;
      if (interval > 1) return Math.floor(interval) + " days ago";
      interval = seconds / 3600;
      if (interval > 1) return Math.floor(interval) + " hours ago";
      interval = seconds / 60;
      if (interval > 1) return Math.floor(interval) + " minutes ago";
      return Math.floor(seconds) + " seconds ago";
    }
  }
};

const RightSidebar = {
  name: 'RightSidebar',
  template: `
    <div class="right-sidebar-mini right-sidebar">
      <div class="right-sidebar-panel p-0">
        <div class="card shadow-none">
          <div class="card-body p-0">
            <div class="media-height p-3" data-scrollbar="init">
              <div v-for="(u, idx) in users" :key="u.name" :class="['d-flex align-items-center', idx < users.length - 1 ? 'mb-4' : '']">
                <div :class="['iq-profile-avatar', u.statusClass]">
                  <img class="rounded-circle avatar-50" :src="u.img" alt="">
                </div>
                <div class="ms-3">
                  <h6 class="mb-0">{{ u.name }}</h6>
                  <p class="mb-0">{{ u.role }}</p>
                </div>
              </div>
            </div>
            <div class="right-sidebar-toggle bg-primary text-white mt-3">
              <i class="ri-arrow-left-line side-left-icon"></i>
              <i class="ri-arrow-right-line side-right-icon"><span class="ms-3 d-inline-block">Close Menu</span></i>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      users: [
        { img: '../assets/images/user/01.jpg', name: 'Anna Sthesia', role: 'Just Now', statusClass: 'status-online' },
        { img: '../assets/images/user/02.jpg', name: 'Paul Molive', role: 'Admin', statusClass: 'status-online' },
        { img: '../assets/images/user/03.jpg', name: 'Anna Mull', role: 'Admin', statusClass: 'status-online' },
        { img: '../assets/images/user/04.jpg', name: 'Paige Turner', role: 'Admin', statusClass: 'status-online' },
        { img: '../assets/images/user/11.jpg', name: 'Bob Frapples', role: 'Admin', statusClass: 'status-online' },
        { img: '../assets/images/user/02.jpg', name: 'Barb Ackue', role: 'Admin', statusClass: 'status-online' },
        { img: '../assets/images/user/03.jpg', name: 'Greta Life', role: 'Admin', statusClass: 'status-online' },
        { img: '../assets/images/user/12.jpg', name: 'Ira Membrit', role: 'Admin', statusClass: 'status-away' },
        { img: '../assets/images/user/01.jpg', name: 'Pete Sariya', role: 'Admin', statusClass: 'status-away' },
        { img: '../assets/images/user/02.jpg', name: 'Monty Carlo', role: 'Admin', statusClass: '' }
      ]
    };
  }
};

createApp({
  components: { SidebarMenu, TopNavbar, RightSidebar }
}).mount('#app');

