<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Colors</h4>
        </div>
      </div>
      <div class="card-body">
        <div class="row g-3">
          <div class="col-lg-2 col-md-3 col-sm-4 col-6 text-center" v-for="c in colors" :key="c.text">
            <div :class="c.class + ' rounded py-4'" />
            <h6 class="mt-2">{{ c.text }}</h6>
          </div>
        </div>
      </div>
    </div>
  </div>
  
</template>

<script>
export default {
  name: 'UIColors',
  data() {
    return {
      colors: [
        { class: 'bg-primary', text: 'Primary' },
        { class: 'bg-secondary', text: 'Secondary' },
        { class: 'bg-success', text: 'Success' },
        { class: 'bg-danger', text: 'Danger' },
        { class: 'bg-warning', text: 'Warning' },
        { class: 'bg-info', text: 'Info' },
        { class: 'bg-light border', text: 'Light' },
        { class: 'bg-dark', text: 'Dark' },
      ]
    }
  }
}
</script>

