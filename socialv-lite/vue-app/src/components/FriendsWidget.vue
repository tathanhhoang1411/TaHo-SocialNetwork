<template>
  <div class="card">
    <div class="card-header d-flex justify-content-between align-items-center px-3 py-2">
      <div class="header-title">
        <h4 class="card-title font-size-16 mb-0">Friends</h4>
      </div>
      <div class="card-header-toolbar d-flex align-items-center gap-2">
        <p class="m-0"><router-link to="/friends" class="text-primary font-size-11 fw-bold">Add New</router-link></p>
        <div class="vr bg-secondary opacity-25" style="height: 12px; width: 1px;"></div>
        <p class="m-0"><a href="#pills-friends-tab" data-bs-toggle="pill" data-bs-target="#friends" class="text-primary font-size-11 fw-bold">View All</a></p>
      </div>
    </div>
    <div class="card-body p-3">
      <ul class="profile-img-gallary p-0 m-0 list-unstyled">
        <li v-for="friend in friends.slice(0, 9)" :key="friend.id" class="friend-item">
          <router-link :to="'/search-result/' + friend.id">
            <img :src="getAvatar(friend.id, friend.avatar)" alt="friend-img" class="img-fluid rounded border shadow-sm" />
          </router-link>
          <router-link :to="'/search-result/' + friend.id">
            <h6 class="mt-1 text-center font-size-11 text-truncate text-dark">{{ friend.name }}</h6>
          </router-link>
        </li>
        <li v-if="friends.length === 0" class="w-100 text-center py-3 text-secondary opacity-50">
           <i class="ri-user-follow-line font-size-24 d-block mb-1"></i>
           <span class="font-size-12">No friends yet</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
import { getAvatar } from '../utils/avatar'

export default {
  name: 'FriendsWidget',
  props: {
    friends: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    getAvatar
  }
}
</script>

<style scoped>
.profile-img-gallary {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
}
.friend-item {
    min-width: 0; /* Ensures text-truncate works inside grid */
}
.friend-item img {
    aspect-ratio: 1/1;
    object-fit: cover;
    width: 100%;
}
</style>
