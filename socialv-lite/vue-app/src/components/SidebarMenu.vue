<template>
  <div class="iq-sidebar  sidebar-default ">
    <div id="sidebar-scrollbar">
      <nav class="iq-sidebar-menu">
        <div class="sidebar-search px-3 py-3 d-lg-none">
          <form action="#" class="searchbox" @submit.prevent="handleSearch">
            <div class="position-relative">
              <input type="text" class="text search-input form-control bg-soft-primary border-0" 
                     placeholder="Search ID User" 
                     v-model="searchQuery"
                     style="border-radius: 10px; padding-right: 40px; height: 45px;">
              <a class="search-link position-absolute end-0 top-50 translate-middle-y me-3 text-primary" 
                 href="#" @click.prevent="handleSearch">
                <i class="ri-search-line font-size-18"></i>
              </a>
            </div>
          </form>
        </div>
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
          <router-link to="/story-archive" custom v-slot="{ navigate, href, isActive }">
            <li :class="{ active: isActive }">
              <a :href="href" @click="navigate" class="">
                <i class="las la-history"></i><span>Saved Stories</span>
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
                <i class="las la-user-friends"></i><span>Suggested Friends</span>
              </a>
            </li>
          </router-link>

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
  data() {
    return {
      searchQuery: ''
    }
  },
  methods: {
    handleSearch() {
        const query = this.searchQuery.trim()
        if (!query) return

        const token = localStorage.getItem('token')
        if (token) {
            try {
                const base64Url = token.split('.')[1]
                const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
                const currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id
                if (String(currentUserId) === String(query)) {
                    this.$router.push('/profile')
                    return
                }
            } catch (e) {}
        }

        this.$router.push({ path: '/search', query: { q: query } })
    },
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
