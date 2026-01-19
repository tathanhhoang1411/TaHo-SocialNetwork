<template>
  <div class="iq-sidebar  sidebar-default ">
    <div id="sidebar-scrollbar">
      <nav class="iq-sidebar-menu">
        <ul id="iq-sidebar-toggle" class="iq-menu">
          <router-link to="/" custom v-slot="{ navigate, href, isActive }">
            <li :class="{ active: isActive }">
              <a :href="href" @click="handleNewsfeedClick($event, navigate)" class=""> 
                <i class="las la-newspaper"></i><span>Newsfeed</span>
              </a>
            </li>
          </router-link>
          <li class="">
            <a href="#settings" data-bs-toggle="collapse" class="collapsed" aria-expanded="false">
              <i class="ri-settings-3-line"></i><span>Settings</span>
              <i class="ri-arrow-right-s-line iq-arrow-right"></i>
            </a>
            <ul id="settings" class="iq-submenu collapse" data-bs-parent="#iq-sidebar-toggle">
              <li class="d-flex align-items-center justify-content-between px-3 py-2">
                <div class="d-flex align-items-center">
                  <i :class="store.theme === 'dark' ? 'ri-moon-line' : 'ri-sun-line'" class="me-2 font-size-18"></i>
                  <span>{{ store.theme === 'dark' ? 'Dark Mode' : 'Light Mode' }}</span>
                </div>
                <div class="form-check form-switch card-switch mb-0">
                  <input 
                    class="form-check-input" 
                    type="checkbox" 
                    id="theme-switch" 
                    :checked="store.theme === 'dark'"
                    @change="toggleTheme"
                  >
                </div>
              </li>
            </ul>
          </li>
          <router-link to="/profile" custom v-slot="{ navigate, href, isActive }">
            <li :class="{ active: isActive }">
              <a :href="href" @click="navigate" class="">
                <i class="las la-user"></i><span>Profile</span>
              </a>
            </li>
          </router-link>
          <router-link to="/group" custom v-slot="{ navigate, href, isActive }">
            <li :class="{ active: isActive }">
              <a :href="href" @click="navigate" class="">
                <i class="las la-users"></i><span>Group</span>
              </a>
            </li>
          </router-link>
          <router-link to="/todo" custom v-slot="{ navigate, href, isActive }">
            <li :class="{ active: isActive }">
              <a :href="href" @click="navigate" class="">
                <i class="las la-check-circle"></i><span>Todo</span>
              </a>
            </li>
          </router-link>
          <router-link to="/calendar" custom v-slot="{ navigate, href, isActive }">
            <li :class="{ active: isActive }">
              <a :href="href" @click="navigate" class="">
                <i class="las la-calendar"></i><span>Calendar</span>
              </a>
            </li>
          </router-link>
          <li class=" ">
            <a href="#mailbox" data-bs-toggle="collapse" class="  collapsed" aria-expanded="false">
              <i class="ri-mail-line"></i><span>Email</span><i class="ri-arrow-right-s-line iq-arrow-right"></i>
            </a>
            <ul id="mailbox" class="iq-submenu collapse" data-bs-parent="#iq-sidebar-toggle">
              <li class="">
                <router-link to="/email/inbox"><i class="  ri-inbox-line"></i>Inbox</router-link>
              </li>
              <li class="">
                <router-link to="/email/compose"><i class="ri-edit-line"></i>Email Compose</router-link>
              </li>
            </ul>
          </li>
          <router-link to="/friends" custom v-slot="{ navigate, href, isActive }">
            <li :class="{ active: isActive }">
              <a :href="href" @click="navigate" class="">
                <i class="las la-user-friends"></i><span>Friends</span>
              </a>
            </li>
          </router-link>
          <router-link to="/faq" custom v-slot="{ navigate, href, isActive }">
            <li :class="{ active: isActive }">
              <a :href="href" @click="navigate" class="">
                <i class="ri-compasses-line"></i><span>Faq</span>
              </a>
            </li>
          </router-link>
          <li class="">
            <a href="#ui-elements" data-bs-toggle="collapse" class="  collapsed" aria-expanded="false"><i class="ri-focus-2-line"></i><span>Ui-Elements</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
            <ul id="ui-elements" class="iq-submenu collapse" data-bs-parent="#iq-sidebar-toggle">
              <li class="">
                <a href="#ui-kit"  data-bs-toggle="collapse" class="  collapsed" aria-expanded="false"><i class="ri-pencil-ruler-line"></i><span>UI Kit</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                <ul id="ui-kit" class="iq-submenu collapse" data-bs-parent="#ui-elements">
                  <li class="">
                    <router-link to="/ui/colors"><i class="ri-font-color"></i>Colors</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/typography"><i class="ri-text"></i>Typography</router-link>
                  </li>
                  <li class="">
                    <router-link to="/ui/alerts"><i class="ri-alert-line"></i>Alerts</router-link>
                  </li>
                  <li class="">
                    <router-link to="/ui/badges"><i class="ri-building-3-line"></i>Badges</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/breadcrumb"><i class="ri-menu-2-line"></i>Breadcrumb</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/buttons"><i class="ri-checkbox-blank-line"></i>Buttons</router-link>
                  </li>
                  <li class="">
                    <router-link to="/ui/cards"><i class="ri-bank-card-line"></i>Cards</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/carousel"><i class="ri-slideshow-line"></i>Carousel</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/video"><i class="ri-slideshow-2-line"></i>Video</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/grid"><i class="ri-grid-line"></i>Grid</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/images"><i class="ri-image-line"></i>Images</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/list-group"><i class="ri-file-list-3-line"></i>list Group</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/modal"><i class="ri-stop-mini-line"></i>Modal</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/notifications"><i class="ri-notification-line"></i>Notifications</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/popovers"><i class="ri-folder-shield-2-line"></i>Popovers</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/progressbars"><i class="ri-battery-low-line"></i>Progressbars</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/tabs"><i class="ri-database-line"></i>Tabs</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/tooltips"><i class="ri-record-mail-line"></i>Tooltips</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/pagination"><i class="ri-pages-line"></i>Pagination</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/collapse"><i class="ri-arrow-up-down-line"></i>Collapse</router-link>
                  </li>
                  <li class=" ">
                    <router-link to="/ui/offcanvas"><i class="ri-layout-right-2-line"></i>Offcanvas</router-link>
                  </li>
                </ul>
              </li>
              <li class="">
                <a href="#forms" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-profile-line"></i><span>Forms</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                <ul id="forms" class="iq-submenu collapse" data-bs-parent="#ui-elements">
                  <li class="">
                    <router-link to="/form/layout"><i class="ri-tablet-line"></i>Form Elements</router-link>
                  </li>
                  <li class="">
                    <router-link to="/form/validation"><i class="ri-device-line"></i>Form Validation</router-link>
                  </li>
                  <li class="">
                    <router-link to="/form/switch"><i class="ri-toggle-line"></i>Form Switch</router-link>
                  </li>
                  <li class="">
                    <router-link to="/form/checkbox"><i class="ri-checkbox-line"></i>Form Checkbox</router-link>
                  </li>
                  <li class="">
                    <router-link to="/form/radio"><i class="ri-radio-button-line"></i>Form Radio</router-link>
                  </li>
                </ul>
              </li>
              <li class="">
                <a href="#wizard-form" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-archive-drawer-line"></i><span>Forms Wizard</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                <ul id="wizard-form" class="iq-submenu collapse" data-bs-parent="#ui-elements">
                  <li class="">
                    <router-link to="/form/wizard"><i class="ri-clockwise-line"></i>Simple Wizard</router-link>
                  </li>
                  <li class="">
                    <router-link to="/form/wizard-validate"><i class="ri-clockwise-2-line"></i>Validate Wizard</router-link>
                  </li>
                  <li class="">
                    <router-link to="/form/wizard-vertical"><i class="ri-anticlockwise-line"></i>Vertical Wizard</router-link>
                  </li>
                </ul>
              </li>
              <li class="">
                <a href="#tables" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-table-line"></i><span>Table</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                <ul id="tables" class="iq-submenu collapse" data-bs-parent="#ui-elements">
                  <li class="">
                    <router-link to="/tables/basic"><i class="ri-table-line"></i>Basic Tables</router-link>
                  </li>
                  <li class="">
                    <router-link to="/tables/data"><i class="ri-database-line"></i>Data Table</router-link>
                  </li>
                  <li class="">
                    <router-link to="/tables/editable"><i class="ri-refund-line"></i>Editable Table</router-link>
                  </li>
                </ul>
              </li>
              <li class="">
                <a href="#icons" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-list-check"></i><span>Icons</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                <ul id="icons" class="iq-submenu collapse" data-bs-parent="#ui-elements">
                  <li class="">
                    <router-link to="/icons/fontawesome"><i class="ri-facebook-fill"></i>Font Awesome 5</router-link>
                  </li>
                  <li class="">
                    <router-link to="/icons/lineawesome"><i class="ri-keynote-line"></i>line Awesome</router-link>
                  </li>
                  <li class="">
                    <router-link to="/icons/remixicon"><i class="ri-remixicon-line"></i>Remixicon</router-link>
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
                    <router-link to="/login"><i class="ri-login-box-line"></i>Login</router-link>
                  </li>
                  <li class="">
                    <router-link to="/signup"><i class="ri-login-circle-line"></i>Register</router-link>
                  </li>
                  <li class="">
                    <router-link to="/recover"><i class="ri-record-mail-line"></i>Recover Password</router-link>
                  </li>
                  <li class="">
                    <router-link to="/confirm-mail"><i class="ri-file-code-line"></i>Confirm Mail</router-link>
                  </li>
                  <li class="">
                    <router-link to="/lock"><i class="ri-lock-line"></i>Lock Screen</router-link>
                  </li>
                </ul>
              </li>
              <li class="">
                <a href="#extra-pages" class="  collapsed" data-bs-toggle="collapse" aria-expanded="false"><i class="ri-pantone-line"></i><span>Extra Pages</span><i class="ri-arrow-right-s-line iq-arrow-right"></i></a>
                <ul id="extra-pages" class="iq-submenu collapse" data-bs-parent="#pages">
                  <li class="">
                    <router-link to="/pages/timeline"><i class="ri-map-pin-time-line"></i>Timeline</router-link>
                  </li>
                  <li class="">
                    <router-link to="/pages/invoice"><i class="ri-question-answer-line"></i>Invoice</router-link>
                  </li>
                  <li class="">
                    <router-link to="/pages/blank-page"><i class="ri-invision-line"></i>Blank Page</router-link>
                  </li>
                  <li class="">
                    <router-link to="/pages/error-404"><i class="ri-error-warning-line"></i>Error 404</router-link>
                  </li>
                  <li class="">
                    <router-link to="/pages/error-500"><i class="ri-error-warning-line"></i>Error 500</router-link>
                  </li>
                  <li class="">
                    <router-link to="/pages/pricing"><i class="ri-price-tag-line"></i>Pricing</router-link>
                  </li>
                  <li class="">
                    <router-link to="/pages/pricing-one"><i class="ri-price-tag-2-line"></i>Pricing 1</router-link>
                  </li>
                  <li class="">
                    <router-link to="/pages/maintenance"><i class="ri-archive-line"></i>Maintenance</router-link>
                  </li>
                  <li class="">
                    <router-link to="/pages/coming-soon"><i class="ri-mastercard-line"></i>Coming Soon</router-link>
                  </li>
                  <li class="">
                    <router-link to="/faq"><i class="ri-compasses-line"></i>Faq</router-link>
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
</template>

<script>
import { store } from '../store'

export default { 
  name: 'SidebarMenu',
  setup() {
    return { store }
  },
  methods: {
    handleNewsfeedClick(e, navigate) {
      if (this.$route.path === '/') {
          e.preventDefault()
          store.triggerNewsfeedRefresh()
      } else {
          navigate(e)
      }
    },
    toggleTheme(e) {
      const isDark = e.target.checked
      store.setTheme(isDark ? 'dark' : 'light')
    }
  }
}
</script>

<style scoped>
#sidebar-scrollbar {
  height: calc(100vh - 80px);
  overflow-y: auto !important;
  overflow-x: hidden;
}

/* Custom Scrollbar for Sidebar */
#sidebar-scrollbar::-webkit-scrollbar {
  width: 6px;
}

#sidebar-scrollbar::-webkit-scrollbar-track {
  background: #f1f1f1;
}

#sidebar-scrollbar::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 10px;
}

#sidebar-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #999;
}
</style>
