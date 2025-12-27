<template>
  <div class="container py-4">
    <div class="card">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Compose Email</h4>
        </div>
        <router-link to="/email/inbox" class="btn btn-outline-primary">Back to Inbox</router-link>
      </div>
      <div class="card-body">
        <form @submit.prevent="onSend">
          <div class="mb-3">
            <label class="form-label">To</label>
            <input v-model="to" type="email" class="form-control" placeholder="recipient@example.com" required>
          </div>
          <div class="mb-3">
            <label class="form-label">Subject</label>
            <input v-model="subject" type="text" class="form-control" placeholder="Subject" required>
          </div>
          <div class="mb-3">
            <label class="form-label">Message</label>
            <textarea v-model="body" class="form-control" rows="6" placeholder="Write your message..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Send</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'EmailCompose',
  props: {
    defaultTo: { type: String, default: '' },
    defaultSubject: { type: String, default: '' },
    defaultBody: { type: String, default: '' }
  },
  emits: ['send'],
  data() {
    return { to: this.defaultTo, subject: this.defaultSubject, body: this.defaultBody }
  },
  methods: {
    onSend() {
      this.$emit('send', { to: this.to, subject: this.subject, body: this.body })
      this.$router.push('/email/inbox')
    }
  }
}
</script>

