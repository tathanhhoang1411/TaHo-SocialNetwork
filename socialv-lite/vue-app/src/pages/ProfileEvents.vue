<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Profile Events</h4>
        </div>
      </div>
      <div class="card-body">
        <ul class="list-inline p-0 m-0">
          <li class="d-flex justify-content-between align-items-center mb-3" v-for="e in events" :key="e.title">
            <div>
              <h6 class="mb-0">{{ e.title }}</h6>
              <small class="text-muted">{{ e.date }}</small>
            </div>
            <button class="btn btn-sm btn-outline-primary">Details</button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProfileEvents',
  data() {
    return {
      events: [
        { title: 'Hackathon', date: '20 Dec 2025' },
        { title: 'Design Meetup', date: '10 Jan 2026' },
        { title: 'Product Launch', date: '05 Feb 2026' }
      ]
    }
  }
}
</script>

