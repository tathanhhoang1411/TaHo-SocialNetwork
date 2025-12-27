<template>
  <div class="container py-4">
    <div class="row">
      <div class="col-lg-8 row m-0 p-0">
        <div class="col-sm-12">
          <CreatePost />
        </div>
        <div class="col-sm-12">
          <FeedItem
            authorName="Anna Sthesia"
            :authorImg="'/assets/images/user/01.jpg'"
            actionText="Add New Post"
            time="Just Now"
            text="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi nulla dolor, ornare at commodo non, feugiat non nisi. Phasellus faucibus mollis pharetra. Proin blandit ac massa sed rhoncus"
            :images="[
              '/assets/images/page-img/p2.jpg',
              '/assets/images/page-img/p1.jpg',
              '/assets/images/page-img/p3.jpg'
            ]"
            :grid="true"
            :likesCount="140"
            :commentsCount="20"
            :sharesCount="99"
            :comments="[
              { name: 'Monty Carlo', img: '/assets/images/user/02.jpg', text: 'Lorem ipsum dolor sit amet', time: '5 min' },
              { name: 'Paul Molive', img: '/assets/images/user/03.jpg', text: 'Lorem ipsum dolor sit amet', time: '5 min' }
            ]"
          />
        </div>
        <div class="col-sm-12">
          <FeedItem
            authorName="Barb Ackue"
            :authorImg="'/assets/images/user/03.jpg'"
            actionText="Added New Image in a Post"
            time="1 hour ago"
            :images="['/assets/images/page-img/p4.jpg']"
            :grid="false"
            :likesCount="140"
            :commentsCount="20"
            :sharesCount="99"
            :comments="[]"
          />
        </div>
        <div class="col-sm-12">
          <FeedItem
            authorName="Bni Cyst"
            :authorImg="'/assets/images/user/1.jpg'"
            actionText="Changed Profile Picture"
            time="3 day ago"
            :images="['/assets/images/page-img/p5.jpg']"
            :grid="false"
            :likesCount="140"
            :commentsCount="20"
            :sharesCount="99"
            :comments="[]"
          />
        </div>
        <div class="col-sm-12">
          <FeedItem
            authorName="Paige Turner"
            :authorImg="'/assets/images/user/02.jpg'"
            actionText="Added New Video in his Timeline"
            time="1 day ago"
            video="https://www.youtube.com/embed/j_GsIanLxZk?rel=0"
            :likesCount="140"
            :commentsCount="20"
            :sharesCount="99"
            :comments="[]"
            text="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi nulla dolor, ornare at commodo non, feugiat non nisi. Phasellus faucibus mollis pharetra. Proin blandit ac massa sed rhoncus"
          />
        </div>
      </div>
      <div class="col-lg-4">
        <Stories />
        <Events />
        <UpcomingBirthday />
        <SuggestedPages />
        <div class="col-sm-12 text-center mt-3">
          <img src="/assets/images/page-img/page-load-loader.gif" alt="loader" style="height: 100px;">
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import CreatePost from '../components/CreatePost.vue'
import FeedItem from '../components/FeedItem.vue'
import SuggestedPages from '../components/SuggestedPages.vue'
import Stories from '../components/Stories.vue'
import Events from '../components/Events.vue'
import UpcomingBirthday from '../components/UpcomingBirthday.vue'

export default {
  name: 'Dashboard',
  components: { CreatePost, FeedItem, SuggestedPages, Stories, Events, UpcomingBirthday }
}
</script>
