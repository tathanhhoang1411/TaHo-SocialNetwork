<template>
  <div class="card">
    <div class="card-body">
      <h2>Photos</h2>
      <div class="friend-list-tab mt-2">
        <ul class="nav nav-pills d-flex align-items-center justify-content-left friend-list-items p-0 mb-2">
          <li>
            <a class="nav-link active" data-bs-toggle="pill" href="#pill-photosofyou" data-bs-target="#photosofyou">Photos of You</a>
          </li>
          <li>
            <a class="nav-link" data-bs-toggle="pill" href="#pill-your-photos" data-bs-target="#your-photos">Your Photos</a>
          </li>
        </ul>
        <div class="tab-content">
          <div class="tab-pane fade active show" id="photosofyou" role="tabpanel">
            <div class="card-body p-0">
              <div class="d-grid gap-2 d-grid-template-1fr-13">
                <div v-for="(img, index) in photosOfYou" :key="'poyu-'+index" class="">
                  <div class="user-images position-relative overflow-hidden">
                    <a href="#">
                      <img :src="img" class="img-fluid rounded" alt="Responsive image">
                    </a>
                    <div class="image-hover-data">
                      <div class="product-elements-icon">
                        <ul class="d-flex align-items-center m-0 p-0 list-inline">
                          <li><a href="#" class="pe-3 text-white"> 60 <i class="ri-thumb-up-line"></i> </a></li>
                          <li><a href="#" class="pe-3 text-white"> 30 <i class="ri-chat-3-line"></i> </a></li>
                          <li><a href="#" class="pe-3 text-white"> 10 <i class="ri-share-forward-line"></i> </a></li>
                        </ul>
                      </div>
                    </div>
                    <a href="#" class="image-edit-btn" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Edit or Remove"><i class="ri-edit-2-fill"></i></a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="tab-pane fade" id="your-photos" role="tabpanel">
            <div class="card-body p-0">
              <div class="d-grid gap-2 d-grid-template-1fr-13">
                 <div v-for="(img, index) in yourPhotos" :key="'yp-'+index" class="">
                  <div class="user-images position-relative overflow-hidden">
                    <a href="#">
                      <img :src="img" class="img-fluid rounded" alt="Responsive image">
                    </a>
                     <div class="image-hover-data">
                      <div class="product-elements-icon">
                        <ul class="d-flex align-items-center m-0 p-0 list-inline">
                          <li><a href="#" class="pe-3 text-white"> 60 <i class="ri-thumb-up-line"></i> </a></li>
                          <li><a href="#" class="pe-3 text-white"> 30 <i class="ri-chat-3-line"></i> </a></li>
                          <li><a href="#" class="pe-3 text-white"> 10 <i class="ri-share-forward-line"></i> </a></li>
                        </ul>
                      </div>
                    </div>
                    <a href="#" class="image-edit-btn" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Edit or Remove"><i class="ri-edit-2-fill"></i></a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProfilePhotos',
  data() {
    return {
      photosOfYou: [
        '/assets/images/page-img/51.jpg',
        '/assets/images/page-img/52.jpg',
        '/assets/images/page-img/53.jpg',
        '/assets/images/page-img/54.jpg',
        '/assets/images/page-img/55.jpg',
        '/assets/images/page-img/56.jpg',
        '/assets/images/page-img/57.jpg',
        '/assets/images/page-img/58.jpg',
        '/assets/images/page-img/59.jpg',
        '/assets/images/page-img/60.jpg',
        '/assets/images/page-img/61.jpg',
        '/assets/images/page-img/62.jpg',
      ],
      yourPhotos: [
         '/assets/images/page-img/51.jpg',
        '/assets/images/page-img/52.jpg',
        '/assets/images/page-img/53.jpg',
        '/assets/images/page-img/54.jpg',
        '/assets/images/page-img/55.jpg',
        '/assets/images/page-img/56.jpg',
        '/assets/images/page-img/57.jpg',
        '/assets/images/page-img/58.jpg',
        '/assets/images/page-img/59.jpg'
      ]
    }
  }
}
</script>
