<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Progressbars</h4>
        </div>
      </div>
      <div class="card-body">
        <div class="progress mb-3">
          <div class="progress-bar" role="progressbar" style="width: 25%">25%</div>
        </div>
        <div class="progress mb-3">
          <div class="progress-bar bg-success" role="progressbar" style="width: 50%">50%</div>
        </div>
        <div class="progress">
          <div class="progress-bar bg-danger" role="progressbar" style="width: 75%">75%</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UIProgressbars' }
</script>

