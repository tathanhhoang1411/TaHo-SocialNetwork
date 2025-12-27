<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Profile Videos</h4>
        </div>
      </div>
      <div class="card-body">
        <div class="ratio ratio-16x9 mb-3">
          <iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="Video" allowfullscreen></iframe>
        </div>
        <p class="text-muted">Sample embedded video.</p>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'ProfileVideos' }
</script>

