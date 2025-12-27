<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Notifications</h4>
        </div>
      </div>
      <div class="card-body">
        <div class="toast show" role="alert" aria-live="assertive" aria-atomic="true">
          <div class="toast-header">
            <i class="ri-notification-line me-2"></i>
            <strong class="me-auto">Bootstrap</strong>
            <small>11 mins ago</small>
            <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
          </div>
          <div class="toast-body">Hello, this is a toast notification.</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UINotifications' }
</script>

