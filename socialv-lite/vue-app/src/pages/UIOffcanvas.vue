<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Offcanvas</h4>
        </div>
      </div>
      <div class="card-body">
        <button class="btn btn-primary" type="button" data-bs-toggle="offcanvas" data-bs-target="#offcanvasExample">Toggle offcanvas</button>
        <div class="offcanvas offcanvas-start" tabindex="-1" id="offcanvasExample">
          <div class="offcanvas-header">
            <h5 class="offcanvas-title">Offcanvas</h5>
            <button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button>
          </div>
          <div class="offcanvas-body">
            <p>Offcanvas content here.</p>
            <button class="btn btn-outline-secondary" data-bs-dismiss="offcanvas">Close</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UIOffcanvas' }
</script>

