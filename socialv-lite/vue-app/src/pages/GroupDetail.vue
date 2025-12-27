<template>
  <div class="container py-4">
    <div class="card mb-4">
      <div class="top-bg-image">
        <img src="/assets/images/page-img/profile-bg1.jpg" class="img-fluid w-100" alt="group-cover">
      </div>
      <div class="card-body text-center">
        <div class="group-icon">
          <img src="/assets/images/page-img/gi-1.jpg" alt="group" class="rounded-circle img-fluid avatar-120">
        </div>
        <div class="pt-3">
          <h3 class="mb-0">Designer</h3>
          <p class="text-muted">Lorem Ipsum data</p>
        </div>
        <div class="d-inline-block pb-3">
          <ul class="d-flex align-items-center justify-content-between list-inline m-0 p-0">
            <li class="pe-3 ps-3">
              <p class="mb-0">Post</p>
              <h6>600</h6>
            </li>
            <li class="pe-3 ps-3">
              <p class="mb-0">Member</p>
              <h6>320</h6>
            </li>
            <li class="pe-3 ps-3">
              <p class="mb-0">Visit</p>
              <h6>1.2k</h6>
            </li>
          </ul>
        </div>
        <button type="button" class="btn btn-primary">Join</button>
      </div>
    </div>

    <div class="card">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Members</h4>
        </div>
      </div>
      <div class="card-body">
        <div class="iq-media-group">
          <a v-for="m in members" :key="m" href="#" class="iq-media me-2 mb-2 d-inline-block">
            <img class="img-fluid avatar-40 rounded-circle" :src="m" alt="">
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'GroupDetail',
  data() {
    return {
      members: [
        '/assets/images/user/05.jpg',
        '/assets/images/user/06.jpg',
        '/assets/images/user/07.jpg',
        '/assets/images/user/08.jpg',
        '/assets/images/user/09.jpg',
        '/assets/images/user/10.jpg'
      ]
    }
  }
}
</script>
