<template>
  <div class="container py-4">
    <div class="card">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Inbox</h4>
        </div>
        <router-link to="/email/compose" class="btn btn-primary">Compose</router-link>
      </div>
      <div class="card-body p-0">
        <ul class="list-group list-group-flush">
          <li v-for="m in messages" :key="m.id" class="list-group-item d-flex align-items-center justify-content-between">
            <div class="d-flex align-items-center">
              <img class="avatar-40 rounded me-3" :src="m.img" alt="">
              <div>
                <h6 class="mb-0">{{ m.title }}</h6>
                <small class="text-muted">{{ m.preview }}</small>
              </div>
            </div>
            <small class="text-muted">{{ m.date }}</small>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'EmailInbox',
  props: {
    messages: {
      type: Array,
      default: () => ([
        { id: 1, img: '/assets/images/user/01.jpg', title: 'Emma Watson', preview: 'Meeting at 10 AM', date: '13 Jun' },
        { id: 2, img: '/assets/images/user/02.jpg', title: 'Lorem Ipsum', preview: 'Design review', date: '20 Apr' },
        { id: 3, img: '/assets/images/user/03.jpg', title: 'Why do we use it?', preview: 'Update docs', date: '30 Jun' },
        { id: 4, img: '/assets/images/user/04.jpg', title: 'Variations Passages', preview: 'Release v1.2', date: '12 Sep' }
      ])
    }
  },
  emits: ['open-message']
}
</script>
