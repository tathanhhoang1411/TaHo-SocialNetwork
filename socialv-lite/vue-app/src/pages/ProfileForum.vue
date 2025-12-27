<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Profile Forum</h4>
        </div>
      </div>
      <div class="card-body">
        <ul class="list-group list-group-flush">
          <li class="list-group-item d-flex justify-content-between align-items-center" v-for="t in topics" :key="t.title">
            <div>
              <h6 class="mb-1">{{ t.title }}</h6>
              <small class="text-muted">{{ t.replies }} replies • Last by {{ t.last }}</small>
            </div>
            <button class="btn btn-sm btn-outline-primary">Open</button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProfileForum',
  data() {
    return {
      topics: [
        { title: 'Welcome to the forum', replies: 12, last: 'Admin' },
        { title: 'Share your projects', replies: 8, last: 'Bni Cyst' },
        { title: 'Help & Support', replies: 24, last: 'Emma' }
      ]
    }
  }
}
</script>

