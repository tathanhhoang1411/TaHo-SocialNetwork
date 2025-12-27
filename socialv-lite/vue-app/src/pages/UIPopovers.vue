<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Popovers</h4>
        </div>
      </div>
      <div class="card-body">
        <button type="button" class="btn btn-secondary me-2" data-bs-toggle="popover" data-bs-title="Popover title" data-bs-content="And here's some amazing content.">Click for popover</button>
        <button type="button" class="btn btn-secondary" data-bs-toggle="popover" data-bs-content="Another popover content">Another popover</button>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UIPopovers' }
</script>

