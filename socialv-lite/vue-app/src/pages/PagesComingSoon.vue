<template>
  <div class="iq-comingsoon pt-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-md-8 text-center">
          <div class="iq-comingsoon-info">
            <router-link to="/">
              <img src="/assets/images/logo.png" class="img-fluid w-50" alt="">
            </router-link>
            <h2 class="mt-4 mb-1">Stay tunned, we're launching very soon</h2>
            <p>We are working very hard to give you the best experience possible!</p>
            <ul class="countdown row list-inline" data-date="Feb 02 2022 20:20:22">
              <li class="col-md-6 col-xl-3">
                <div class="card">
                  <div class="card-body">
                    <span class="text-center" data-days>0</span>Days
                  </div>
                </div>
              </li>
              <li class="col-md-6 col-xl-3">
                <div class="card">
                  <div class="card-body">
                    <span class="text-center" data-hours>0</span>Hours
                  </div>
                </div>
              </li>
              <li class="col-md-6 col-xl-3">
                <div class="card">
                  <div class="card-body">
                    <span class="text-center" data-minutes>0</span>Minutes
                  </div>
                </div>
              </li>
              <li class="col-md-6 col-xl-3">
                <div class="card">
                  <div class="card-body">
                    <span class="text-center" data-seconds>0</span>Seconds
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div class="row justify-content-center">
        <div class="col-lg-6">
          <form class="iq-comingsoon-form mt-5">
            <div class="form-group">
              <input type="email" class="form-control comming mb-0" id="exampleInputEmail1"  placeholder="Enter email address">
              <button type="submit" class="btn btn-primary">Subscribe</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PagesComingSoon'
}
</script>
