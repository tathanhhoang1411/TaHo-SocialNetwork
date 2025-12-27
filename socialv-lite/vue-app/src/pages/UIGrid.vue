<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Grid</h4>
        </div>
      </div>
      <div class="card-body">
        <div class="row mb-3">
          <div class="col-md-4"><div class="bg-light p-3 rounded text-center">.col-md-4</div></div>
          <div class="col-md-4"><div class="bg-light p-3 rounded text-center">.col-md-4</div></div>
          <div class="col-md-4"><div class="bg-light p-3 rounded text-center">.col-md-4</div></div>
        </div>
        <div class="row">
          <div class="col-sm-6"><div class="bg-light p-3 rounded text-center">.col-sm-6</div></div>
          <div class="col-sm-6"><div class="bg-light p-3 rounded text-center">.col-sm-6</div></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UIGrid' }
</script>

