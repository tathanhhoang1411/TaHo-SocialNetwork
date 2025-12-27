<template>
  <div class="container py-4">
    <div class="row">
      <div class="col-md-6 col-lg-4 mb-4" v-for="f in friends" :key="f.name">
        <div class="card h-100">
          <div class="card-body text-center">
            <img :src="f.img" alt="user" class="avatar-120 rounded-circle mb-3">
            <h5 class="mb-0">{{ f.name }}</h5>
            <p class="text-muted">{{ f.title }}</p>
            <div class="d-flex justify-content-center gap-2">
              <button class="btn btn-primary" @click="$emit('add-friend', f)">Add Friend</button>
              <button class="btn btn-outline-secondary" @click="$emit('message', f)">Message</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FriendList',
  props: {
    friends: {
      type: Array,
      default: () => ([
        { img: '/assets/images/user/01.jpg', name: 'Jaques Amole', title: 'Designer' },
        { img: '/assets/images/user/02.jpg', name: 'Lucy Tania', title: 'Developer' },
        { img: '/assets/images/user/03.jpg', name: 'Manny Petty', title: 'Photographer' },
        { img: '/assets/images/user/04.jpg', name: 'Marsha Mello', title: 'Manager' },
        { img: '/assets/images/user/05.jpg', name: 'John Doe', title: 'Engineer' },
        { img: '/assets/images/user/06.jpg', name: 'Jane Roe', title: 'Artist' }
      ])
    }
  },
  emits: ['add-friend', 'message']
}
</script>
