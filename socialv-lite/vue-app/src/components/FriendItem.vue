<template>
  <div class="col-md-6 col-lg-6 mb-3">
    <div class="iq-friendlist-block">
      <div class="d-flex align-items-center justify-content-between">
        <div class="d-flex align-items-center">
          <router-link :to="'/search-result/' + (friend.id || friend.userId)">
            <img :src="friend.image" alt="profile-img" class="avatar-70">
          </router-link>
          <div class="friend-info ms-3">
            <router-link :to="'/search-result/' + (friend.id || friend.userId)">
                <h5 class="mb-0">{{ friend.name }}</h5>
            </router-link>
            <p class="mb-0">{{ friend.friendsCount }} friends</p>
          </div>
        </div>
        <div class="card-header-toolbar d-flex align-items-center">
          <div class="dropdown">
            <span class="dropdown-toggle btn btn-secondary me-2" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-expanded="true" role="button">
              <i class="ri-check-line me-1 text-white"></i> Friend
            </span>
            <div class="dropdown-menu dropdown-menu-right" aria-labelledby="dropdownMenuButton">
              <a class="dropdown-item" href="javascript:void(0)">Get Notification</a>
              <a class="dropdown-item" href="javascript:void(0)">Close Friend</a>
              <a class="dropdown-item" href="javascript:void(0)">Unfollow</a>
              <a class="dropdown-item text-danger" href="javascript:void(0)" @click="$emit('action', 'unfriend', friend)">Unfriend</a>
              <a class="dropdown-item" href="javascript:void(0)">Block</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FriendItem',
  props: {
    friend: {
      type: Object,
      required: true
    }
  },
  emits: ['action']
}
</script>
