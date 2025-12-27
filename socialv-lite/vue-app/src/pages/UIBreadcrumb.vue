<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Breadcrumb</h4>
        </div>
      </div>
      <div class="card-body">
        <nav aria-label="breadcrumb">
          <ol class="breadcrumb">
            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
            <li class="breadcrumb-item"><router-link to="/ui">UI</router-link></li>
            <li class="breadcrumb-item active" aria-current="page">Breadcrumb</li>
          </ol>
        </nav>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UIBreadcrumb' }
</script>

