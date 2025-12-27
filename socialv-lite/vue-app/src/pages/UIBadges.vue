<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Badges</h4>
        </div>
      </div>
      <div class="card-body">
        <h6 class="mb-3">Contextual</h6>
        <span class="badge bg-primary me-2">Primary</span>
        <span class="badge bg-secondary me-2">Secondary</span>
        <span class="badge bg-success me-2">Success</span>
        <span class="badge bg-danger me-2">Danger</span>
        <span class="badge bg-warning text-dark me-2">Warning</span>
        <span class="badge bg-info me-2">Info</span>
        <span class="badge bg-dark">Dark</span>
        <hr>
        <h6 class="mb-3">Pills</h6>
        <span class="badge rounded-pill bg-primary me-2">Primary</span>
        <span class="badge rounded-pill bg-success me-2">Success</span>
        <span class="badge rounded-pill bg-danger me-2">Danger</span>
        <span class="badge rounded-pill bg-warning text-dark me-2">Warning</span>
        <span class="badge rounded-pill bg-info">Info</span>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UIBadges' }
</script>

