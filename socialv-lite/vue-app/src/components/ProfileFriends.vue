<template>
  <div class="card">
    <div class="card-body">
      <h2>Friends</h2>
      <div class="friend-list-tab mt-2">
        <ul class="nav nav-pills d-flex align-items-center justify-content-left friend-list-items p-0 mb-2">
          <li>
            <a class="nav-link active" data-bs-toggle="pill" href="#pill-all-friends" data-bs-target="#all-friends">All Friends</a>
          </li>
          <li>
            <a class="nav-link" data-bs-toggle="pill" href="#pill-recently-add" data-bs-target="#recently-add">Recently Added</a>
          </li>
          <li>
            <a class="nav-link" data-bs-toggle="pill" href="#pill-closefriends" data-bs-target="#closefriends"> Close friends</a>
          </li>
          <li>
            <a class="nav-link" data-bs-toggle="pill" href="#pill-home" data-bs-target="#home-town"> Home/Town</a>
          </li>
          <li>
            <a class="nav-link" data-bs-toggle="pill" href="#pill-following" data-bs-target="#following">Following</a>
          </li>
        </ul>
        <div class="tab-content">
          <div class="tab-pane fade active show" id="all-friends" role="tabpanel">
            <div class="card-body p-0">
              <div class="row">
                <FriendItem v-for="(friend, index) in allFriends" :key="'all-'+index" :friend="friend" />
              </div>
            </div>
          </div>
          <div class="tab-pane fade" id="recently-add" role="tabpanel">
            <div class="card-body p-0">
              <div class="row">
                <FriendItem v-for="(friend, index) in recentlyAdded" :key="'recent-'+index" :friend="friend" />
              </div>
            </div>
          </div>
          <div class="tab-pane fade" id="closefriends" role="tabpanel">
            <div class="card-body p-0">
              <div class="row">
                <FriendItem v-for="(friend, index) in closeFriends" :key="'close-'+index" :friend="friend" />
              </div>
            </div>
          </div>
          <div class="tab-pane fade" id="home-town" role="tabpanel">
            <div class="card-body p-0">
              <div class="row">
                <FriendItem v-for="(friend, index) in homeTown" :key="'home-'+index" :friend="friend" />
              </div>
            </div>
          </div>
          <div class="tab-pane fade" id="following" role="tabpanel">
            <div class="card-body p-0">
              <div class="row">
                <FriendItem v-for="(friend, index) in following" :key="'follow-'+index" :friend="friend" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import FriendItem from './FriendItem.vue'

export default {
  name: 'ProfileFriends',
  components: {
    FriendItem
  },
  data() {
    return {
      allFriends: [
        { name: 'Petey Cruiser', image: '/assets/images/user/05.jpg', friendsCount: 15 },
        { name: 'Anna Sthesia', image: '/assets/images/user/06.jpg', friendsCount: 50 },
        { name: 'Paul Molive', image: '/assets/images/user/07.jpg', friendsCount: 10 },
        { name: 'Gail Forcewind', image: '/assets/images/user/08.jpg', friendsCount: 20 },
        { name: 'Paige Turner', image: '/assets/images/user/09.jpg', friendsCount: 12 },
        { name: 'b Frapples', image: '/assets/images/user/10.jpg', friendsCount: 6 },
        { name: 'Walter Melon', image: '/assets/images/user/13.jpg', friendsCount: 30 },
        { name: 'Barb Ackue', image: '/assets/images/user/14.jpg', friendsCount: 14 }
      ],
      recentlyAdded: [
         { name: 'Petey Cruiser', image: '/assets/images/user/05.jpg', friendsCount: 15 },
         { name: 'Anna Sthesia', image: '/assets/images/user/06.jpg', friendsCount: 50 },
         { name: 'Paul Molive', image: '/assets/images/user/07.jpg', friendsCount: 10 }
      ],
      closeFriends: [
        { name: 'Gail Forcewind', image: '/assets/images/user/08.jpg', friendsCount: 20 },
        { name: 'Paige Turner', image: '/assets/images/user/09.jpg', friendsCount: 12 }
      ],
      homeTown: [
         { name: 'b Frapples', image: '/assets/images/user/10.jpg', friendsCount: 6 },
         { name: 'Walter Melon', image: '/assets/images/user/13.jpg', friendsCount: 30 }
      ],
      following: [
         { name: 'Barb Ackue', image: '/assets/images/user/14.jpg', friendsCount: 14 },
         { name: 'Petey Cruiser', image: '/assets/images/user/05.jpg', friendsCount: 15 }
      ]
    }
  }
}
</script>
