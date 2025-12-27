<template>
  <div class="container py-4">
    <div class="card mb-4">
      <div class="top-bg-image">
        <img src="/assets/images/page-img/profile-bg7.jpg" class="img-fluid w-100" alt="groups-cover">
      </div>
      <div class="card-body">
        <h4 class="mb-0">Groups</h4>
      </div>
    </div>

    <div class="row">
      <div class="col-md-6 col-lg-4 mb-4" v-for="g in groups" :key="g.name">
        <div class="card h-100 mb-0">
          <div class="top-bg-image">
            <img :src="g.bg" class="img-fluid w-100" alt="group-bg">
          </div>
          <div class="card-body text-center">
            <div class="group-icon">
              <img :src="g.icon" alt="profile-img" class="rounded-circle img-fluid avatar-120">
            </div>
            <div class="group-info pt-3 pb-3">
              <h4 class="mb-1">{{ g.name }}</h4>
              <p class="mb-0">{{ g.desc }}</p>
            </div>
            <div class="group-details d-inline-block pb-3">
              <ul class="d-flex align-items-center justify-content-between list-inline m-0 p-0">
                <li class="pe-3 ps-3">
                  <p class="mb-0">Post</p>
                  <h6>{{ g.post }}</h6>
                </li>
                <li class="pe-3 ps-3">
                  <p class="mb-0">Member</p>
                  <h6>{{ g.member }}</h6>
                </li>
                <li class="pe-3 ps-3">
                  <p class="mb-0">Visit</p>
                  <h6>{{ g.visit }}</h6>
                </li>
              </ul>
            </div>
            <div class="group-member mb-3">
              <div class="iq-media-group">
                <a v-for="m in members" :key="m" href="#" class="iq-media">
                  <img class="img-fluid avatar-40 rounded-circle" :src="m" alt="">
                </a>
              </div>
            </div>
            <button type="button" class="btn btn-primary d-block w-100" @click="$emit('join-group', g)">Join</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Group',
  props: {
    groups: {
      type: Array,
      default: () => ([
        { name: 'Designer', desc: 'Lorem Ipsum data', bg: '/assets/images/page-img/profile-bg1.jpg', icon: '/assets/images/page-img/gi-1.jpg', post: 600, member: 320, visit: '1.2k' },
        { name: 'R & D', desc: 'Lorem Ipsum data', bg: '/assets/images/page-img/profile-bg2.jpg', icon: '/assets/images/page-img/gi-2.jpg', post: 300, member: 210, visit: '1.1k' },
        { name: 'Graphics', desc: 'Lorem Ipsum data', bg: '/assets/images/page-img/profile-bg3.jpg', icon: '/assets/images/page-img/gi-3.jpg', post: 320, member: 100, visit: '1.0k' },
        { name: 'Developer', desc: 'Lorem Ipsum data', bg: '/assets/images/page-img/profile-bg4.jpg', icon: '/assets/images/page-img/gi-4.jpg', post: 800, member: 480, visit: '2.2k' },
        { name: 'Tester', desc: 'Lorem Ipsum data', bg: '/assets/images/page-img/profile-bg5.jpg', icon: '/assets/images/page-img/gi-5.jpg', post: 200, member: 100, visit: '32' },
        { name: 'Events', desc: 'Lorem Ipsum data', bg: '/assets/images/page-img/profile-bg6.jpg', icon: '/assets/images/page-img/gi-6.jpg', post: 1000, member: 500, visit: '3.2k' },
        { name: 'Coder', desc: 'Lorem Ipsum data', bg: '/assets/images/page-img/profile-bg7.jpg', icon: '/assets/images/page-img/gi-7.jpg', post: 300, member: 220, visit: '25k' }
      ])
    },
    members: {
      type: Array,
      default: () => ([
        '/assets/images/user/05.jpg',
        '/assets/images/user/06.jpg',
        '/assets/images/user/07.jpg',
        '/assets/images/user/08.jpg',
        '/assets/images/user/09.jpg',
        '/assets/images/user/10.jpg'
      ])
    }
  },
  emits: ['join-group']
}
</script>
