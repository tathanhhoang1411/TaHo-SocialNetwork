<template>
  <div class="card">
    <div class="card-header d-flex justify-content-between">
      <div class="header-title">
        <h4 class="card-title">Stories</h4>
      </div>
    </div>
    <div class="card-body">
      <ul class="media-story list-inline m-0 p-0">
        <li class="d-flex mb-3 align-items-center">
          <i class="ri-add-line"></i>
          <div class="stories-data ms-3">
            <h5>Creat Your Story</h5>
            <p class="mb-0">time to story</p>
          </div>
        </li>
        <li class="d-flex mb-3 align-items-center active">
          <img src="/assets/images/page-img/s2.jpg" alt="story-img" class="rounded-circle img-fluid">
          <div class="stories-data ms-3">
            <h5>Anna Mull</h5>
            <p class="mb-0">1 hour ago</p>
          </div>
        </li>
        <li class="d-flex mb-3 align-items-center">
          <img src="/assets/images/page-img/s3.jpg" alt="story-img" class="rounded-circle img-fluid">
          <div class="stories-data ms-3">
            <h5>Ira Membrit</h5>
            <p class="mb-0">4 hour ago</p>
          </div>
        </li>
        <li class="d-flex align-items-center">
          <img src="/assets/images/page-img/s1.jpg" alt="story-img" class="rounded-circle img-fluid">
          <div class="stories-data ms-3">
            <h5>Bob Frapples</h5>
            <p class="mb-0">9 hour ago</p>
          </div>
        </li>
      </ul>
      <a href="#" class="btn btn-primary d-block mt-3">See All</a>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Stories'
}
</script>
