<template>
  <div class="container py-4">
    <div class="row">
      <div class="col-md-6 mb-4">
        <div class="card card-block card-stretch card-height h-100">
          <div class="card-header d-flex justify-content-between">
            <div class="header-title">
              <h4 class="card-title">Basic Card</h4>
            </div>
          </div>
          <div class="card-body">
            <p>Example of a basic card with content.</p>
          </div>
        </div>
      </div>
      <div class="col-md-6 mb-4">
        <div class="card h-100">
          <img src="/assets/images/page-img/p1.jpg" class="card-img-top" alt="card-image">
          <div class="card-body">
            <h5 class="card-title">Card with Image</h5>
            <p class="card-text">Supporting text below as a natural lead-in to additional content.</p>
            <a href="#" class="btn btn-primary">Action</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UICards' }
</script>

