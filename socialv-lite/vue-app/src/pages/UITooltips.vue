<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Tooltips</h4>
        </div>
      </div>
      <div class="card-body">
        <button type="button" class="btn btn-primary me-2" data-bs-toggle="tooltip" title="Tooltip on top">Hover me</button>
        <button type="button" class="btn btn-secondary" data-bs-toggle="tooltip" title="Another tooltip">Another tooltip</button>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UITooltips' }
</script>

