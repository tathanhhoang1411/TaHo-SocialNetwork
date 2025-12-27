<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Buttons</h4>
        </div>
      </div>
      <div class="card-body">
        <div class="mb-3">
          <button class="btn btn-primary me-2">Primary</button>
          <button class="btn btn-secondary me-2">Secondary</button>
          <button class="btn btn-success me-2">Success</button>
          <button class="btn btn-danger me-2">Danger</button>
          <button class="btn btn-warning me-2">Warning</button>
          <button class="btn btn-info me-2">Info</button>
          <button class="btn btn-light me-2">Light</button>
          <button class="btn btn-dark">Dark</button>
        </div>
        <div class="mb-3">
          <button class="btn btn-outline-primary me-2">Outline Primary</button>
          <button class="btn btn-outline-success me-2">Outline Success</button>
          <button class="btn btn-outline-danger me-2">Outline Danger</button>
          <button class="btn btn-outline-warning me-2">Outline Warning</button>
          <button class="btn btn-outline-info">Outline Info</button>
        </div>
        <div class="mb-3">
          <button class="btn btn-primary btn-lg me-2">Large</button>
          <button class="btn btn-primary me-2">Default</button>
          <button class="btn btn-primary btn-sm">Small</button>
        </div>
        <div class="mb-3">
          <a href="#" class="btn btn-primary me-2" role="button">Link Button</a>
          <button class="btn btn-primary" type="submit">Submit Button</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UIButtons' }
</script>

