<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Profile Badges</h4>
        </div>
      </div>
      <div class="card-body">
        <span class="badge bg-success me-2">Verified</span>
        <span class="badge bg-primary me-2">Top Contributor</span>
        <span class="badge bg-info">Beta Tester</span>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'ProfileBadges' }
</script>

