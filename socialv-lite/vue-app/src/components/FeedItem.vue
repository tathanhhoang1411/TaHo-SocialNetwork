<template>
  <div class="card card-block card-stretch card-height">
    <div class="card-body">
      <div class="user-post-data">
        <div class="d-flex justify-content-between">
          <div class="me-3">
            <img class="rounded-circle img-fluid avatar-50" :src="getAvatar(authorImg)" alt="">
          </div>
          <div class="w-100">
            <div class="d-flex justify-content-between">
              <div>
                <h5 class="mb-0 d-inline-block">{{ authorName }}</h5>
                <span class="mb-0 d-inline-block">{{ actionText }}</span>
                <p class="mb-0 text-primary">{{ time }}</p>
              </div>
              <div class="card-post-toolbar">
                <div class="dropdown">
                  <span class="dropdown-toggle" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false" role="button">
                    <i class="ri-more-fill"></i>
                  </span>
                  <div class="dropdown-menu m-0 p-0">
                    <a class="dropdown-item p-3" href="#"><div class="d-flex align-items-top"><div class="h4"><i class="ri-save-line"></i></div><div class="data ms-2"><h6>Save Post</h6><p class="mb-0">Add this to your saved items</p></div></div></a>
                    <a class="dropdown-item p-3" href="#"><div class="d-flex align-items-top"><i class="ri-close-circle-line h4"></i><div class="data ms-2"><h6>Hide Post</h6><p class="mb-0">See fewer posts like this.</p></div></div></a>
                    <a class="dropdown-item p-3" href="#"><div class="d-flex align-items-top"><i class="ri-user-unfollow-line h4"></i><div class="data ms-2"><h6>Unfollow User</h6><p class="mb-0">Stop seeing posts but stay friends.</p></div></div></a>
                    <a class="dropdown-item p-3" href="#"><div class="d-flex align-items-top"><i class="ri-notification-line h4"></i><div class="data ms-2"><h6>Notifications</h6><p class="mb-0">Turn on notifications for this post</p></div></div></a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="text" class="mt-3">
        <p>{{ text }}</p>
      </div>

      <div v-if="images && images.length" class="user-post">
        <div v-if="grid" class="d-grid grid-rows-2 grid-flow-col gap-3">
          <div class="row-span-2 row-span-md-1" v-if="images[0]">
            <img :src="images[0]" alt="post-image" class="img-fluid rounded w-100">
          </div>
          <div class="row-span-1" v-if="images[1]">
            <img :src="images[1]" alt="post-image" class="img-fluid rounded w-100">
          </div>
          <div class="row-span-1" v-if="images[2]">
            <img :src="images[2]" alt="post-image" class="img-fluid rounded w-100">
          </div>
        </div>
        <div v-else>
          <a href="javascript:void();"><img :src="images[0]" alt="post-image" class="img-fluid rounded w-100"></a>
        </div>
      </div>

      <div v-if="video" class="user-post">
        <div class="ratio ratio-16x9">
          <iframe :src="video" allowfullscreen></iframe>
        </div>
      </div>

      <div class="comment-area mt-3">
        <div class="d-flex justify-content-between align-items-center flex-wrap">
          <div class="like-block position-relative d-flex align-items-center">
            <div class="d-flex align-items-center">
              <div class="like-data">
                <div class="dropdown">
                  <span class="dropdown-toggle" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false" role="button">
                    <img :src="icon('01.png')" class="img-fluid" alt="">
                  </span>
                  <div class="dropdown-menu py-2">
                    <a class="ms-2 me-2" href="#" data-bs-toggle="tooltip" data-bs-placement="top" title="Like"><img :src="icon('01.png')" class="img-fluid" alt=""></a>
                    <a class="me-2" href="#" data-bs-toggle="tooltip" data-bs-placement="top" title="Love"><img :src="icon('02.png')" class="img-fluid" alt=""></a>
                    <a class="me-2" href="#" data-bs-toggle="tooltip" data-bs-placement="top" title="Happy"><img :src="icon('03.png')" class="img-fluid" alt=""></a>
                    <a class="me-2" href="#" data-bs-toggle="tooltip" data-bs-placement="top" title="HaHa"><img :src="icon('04.png')" class="img-fluid" alt=""></a>
                    <a class="me-2" href="#" data-bs-toggle="tooltip" data-bs-placement="top" title="Think"><img :src="icon('05.png')" class="img-fluid" alt=""></a>
                    <a class="me-2" href="#" data-bs-toggle="tooltip" data-bs-placement="top" title="Sade"><img :src="icon('06.png')" class="img-fluid" alt=""></a>
                    <a class="me-2" href="#" data-bs-toggle="tooltip" data-bs-placement="top" title="Lovely"><img :src="icon('07.png')" class="img-fluid" alt=""></a>
                  </div>
                </div>
              </div>
              <div class="total-like-block ms-2 me-3">
                <div class="dropdown">
                  <span class="dropdown-toggle" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false" role="button">
                    {{ likesCount }} Likes
                  </span>
                  <div class="dropdown-menu">
                    <a class="dropdown-item" href="#">Max Emum</a>
                    <a class="dropdown-item" href="#">Bill Yerds</a>
                    <a class="dropdown-item" href="#">Hap E. Birthday</a>
                  </div>
                </div>
              </div>
            </div>
            <div class="total-comment-block">
              <div class="dropdown">
                <span class="dropdown-toggle" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false" role="button">
                  {{ commentsCount }} Comment
                </span>
                <div class="dropdown-menu">
                  <a class="dropdown-item" href="#">Other</a>
                </div>
              </div>
            </div>
          </div>
          <div class="share-block d-flex align-items-center feather-icon mt-2 mt-md-0">
            <a href="javascript:void();"><i class="ri-share-line"></i>
              <span class="ms-1">{{ sharesCount }} Share</span></a>
          </div>
        </div>
        <hr>
        <ul class="post-comments list-inline p-0 m-0">
          <li class="mb-2" v-for="c in comments" :key="c.name + c.time">
            <div class="d-flex">
              <div class="user-img">
                <img :src="c.img" alt="userimg" class="avatar-35 rounded-circle img-fluid">
              </div>
              <div class="comment-data-block ms-3">
                <h6>{{ c.name }}</h6>
                <p class="mb-0">{{ c.text }}</p>
                <div class="d-flex flex-wrap align-items-center comment-activity">
                  <a href="javascript:void();">like</a>
                  <a href="javascript:void();">reply</a>
                  <a href="javascript:void();">translate</a>
                  <span> {{ c.time }} </span>
                </div>
              </div>
            </div>
          </li>
        </ul>
        <form class="comment-text d-flex align-items-center mt-3" action="javascript:void(0);">
          <input type="text" class="form-control rounded" placeholder="Enter Your Comment">
          <div class="comment-attagement d-flex">
            <a href="javascript:void();"><i class="ri-link me-3"></i></a>
            <a href="javascript:void();"><i class="ri-user-smile-line me-3"></i></a>
            <a href="javascript:void();"><i class="ri-camera-line me-3"></i></a>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FeedItem',
  props: {
    authorName: String,
    authorImg: String,
    actionText: String,
    time: String,
    text: String,
    video: String,
    images: Array,
    grid: Boolean,
    likesCount: Number,
    commentsCount: Number,
    sharesCount: Number,
    comments: Array
  },
  methods: {
    icon(name) {
      return `/assets/images/icon/${name}`;
    },
    getAvatar(img) {
      return img || '/assets/images/user/user-1.jpg';
    }
  }
}
</script>
