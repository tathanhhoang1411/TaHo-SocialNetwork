<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Embed Video</h4>
        </div>
      </div>
      <div class="card-body">
        <div class="ratio ratio-16x9">
          <iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="YouTube video" allowfullscreen></iframe>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UIEmbedVideo' }
</script>

