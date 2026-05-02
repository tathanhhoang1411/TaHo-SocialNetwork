<template>
  <div class="card card-block card-stretch card-height mb-0" :class="{ 'h-100': isDetailView }">
    <div class="card-body p-0" :class="{ 'h-100': isDetailView }">
      <div class="row g-0 h-100">
        <!-- Part 1: Post Content -->
        <div :class="isDetailView ? 'col-lg-8 border-end detail-post-column h-100 custom-scrollbar' : 'col-12'" class="p-3 d-flex flex-column" :style="isDetailView ? 'overflow-y: auto;' : ''">
          <div class="user-post-data">
        <div class="d-flex justify-content-between">
          <div class="me-3">
            <a href="javascript:void(0);" @click="navigateToProfile">
                <img class="rounded-circle img-fluid" :src="getAvatar(review.OwnerID, authorAvatar)" alt="" style="width: 50px; height: 50px; min-width: 50px; object-fit: cover;">
            </a>
          </div>
          <div class="w-100">
            <div class="d-flex justify-content-between">
              <div class="user-data-block ms-3">
                <h5 class="mb-0">
                    <a href="javascript:void(0);" @click="navigateToProfile" class="text-body">{{ authorName || 'Unknown User' }}</a>
                    <span v-if="sharedReview" class="text-secondary font-size-14 ms-1"> shared a post</span>
                </h5>
                <span class="mb-0 d-inline-block text-secondary ms-1">{{ review.ProductName || review.Rating > 0 ? 'reviewed' : 'posted' }}</span>
                <span v-if="taggedUsers && taggedUsers.length > 0" class="mb-0 d-inline-block text-secondary font-size-12 ms-1">
                    — with 
                    <template v-for="(user, index) in taggedUsers" :key="user.id">
                        <a href="javascript:void(0);" @click="$router.push('/search-result/' + user.id)" class="fw-bold text-dark">{{ user.name }}</a><span v-if="index < taggedUsers.length - 1">, </span>
                    </template>
                </span>
                <p class="mb-0 text-primary">{{ formatTime(review.createdAt || review.CreatedAt) }}</p>
              </div>
              <div class="card-post-toolbar">
                <div class="dropdown">
                  <span class="dropdown-toggle" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false" role="button">
                    <i class="ri-more-fill"></i>
                  </span>
                  <div class="dropdown-menu m-0 p-0">
                    <a v-if="isOwner" class="dropdown-item p-3" href="javascript:void(0);" @click="handleDelete">
                      <div class="d-flex align-items-top">
                        <div class="h4"><i class="ri-delete-bin-line"></i></div>
                        <div class="data ms-2">
                          <h6>Delete Post</h6>
                          <p class="mb-0">Remove this post forever</p>
                        </div>
                      </div>
                    </a>
                    <a class="dropdown-item p-3" href="#">
                      <div class="d-flex align-items-top">
                        <div class="h4"><i class="ri-save-line"></i></div>
                        <div class="data ms-2">
                          <h6>Save Post</h6>
                          <p class="mb-0">Add this to your saved items</p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Product Info Section (Only for Review Posts) -->
      <div v-if="review.ProductName || (review.Rating > 0)" class="mt-3 p-3 bg-light rounded shadow-sm border border-light">
          <div class="d-flex justify-content-between align-items-center">
              <div class="flex-grow-1 me-3">
                  <h5 v-if="review.ProductName" class="mb-1 text-primary fw-bold" v-html="formatContent(review.ProductName)"></h5>
                  <div v-if="review.Rating > 0" class="d-flex align-items-center">
                      <div class="d-flex gap-1">
                          <i v-for="n in 5" :key="n" 
                             :class="['ri-star-fill font-size-18', n <= review.Rating ? 'text-warning' : 'text-secondary opacity-50']">
                          </i>
                      </div>
                      <span class="ms-2 text-secondary font-size-14">({{ review.Rating }}/5)</span>
                  </div>
              </div>
              <div v-if="review.Price > 0" class="flex-shrink-0 text-end">
                  <span class="badge bg-success font-size-14 rounded-pill px-3 py-2 shadow-sm">{{ formatPrice(review.Price || review.price || 0) }}₫</span>
              </div>
          </div>
      </div>

      <div class="mt-3">
        <p class="font-size-15 line-height-1-5 mb-1" 
           :class="{ 'text-collapsed': !isTextExpanded && isMainTextLong }" 
           v-html="formatContent(review.ReviewText)"></p>
        <a href="javascript:void(0);" 
           v-if="isMainTextLong && !isTextExpanded" 
           @click="isTextExpanded = true" 
           class="fw-bold text-primary font-size-14 d-inline-block mt-1">... More</a>
      </div>

      <!-- Shared Review Content -->
      <div v-if="sharedReview" class="mt-3 p-3 rounded border bg-soft-primary cursor-pointer" @click="navigateToSharedPost">
         <div class="d-flex align-items-center mb-2">
            <a href="javascript:void(0);" @click.stop="navigateToSharedProfile">
                <img :src="getAvatar(sharedReview.ownerID || sharedReview.OwnerID, sharedAuthorAvatar)" class="rounded-circle" style="width: 40px; height: 40px; object-fit: cover;">
            </a>
            <div class="ms-2">
                <h6 class="mb-0">
                    <a href="javascript:void(0);" @click.stop="navigateToSharedProfile" class="text-dark">{{ sharedAuthorName || 'Unknown User' }}</a>
                </h6>
                <small class="text-secondary">{{ formatTime(sharedReview.createdAt || sharedReview.CreatedAt) }}</small>
            </div>
         </div>

         <p class="font-size-15 mb-1" 
            :class="{ 'text-collapsed': !isSharedTextExpanded && isSharedTextLong }"
            v-html="formatContent(sharedReview.reviewText || sharedReview.ReviewText)"></p>
         <a href="javascript:void(0);" 
            v-if="isSharedTextLong && !isSharedTextExpanded" 
            @click.stop="isSharedTextExpanded = true" 
            class="fw-bold text-primary font-size-14 d-inline-block mb-2 mt-1">... More</a>
         
         <!-- Link Preview Card (Inside Share if belongs to share) -->
         <div v-if="linkMetadata && !review.ReviewText.includes(linkMetadata.url)" class="mb-3 link-preview-container">
             <a :href="linkMetadata.url" target="_blank" class="text-decoration-none border rounded d-block overflow-hidden bg-white shadow-sm hover-shadow">
                 <div class="row g-0">
                     <div v-if="linkMetadata.image" class="col-4 position-relative">
                         <img :src="linkMetadata.image" class="w-100 h-100 object-cover" style="min-height: 120px;">
                         <div v-if="linkMetadata.publisher.includes('SHOPEE')" class="position-absolute bottom-0 end-0 p-1 bg-white rounded-start" style="opacity: 0.9;">
                             <span class="text-orange font-size-10 fw-bold">Shopee</span>
                         </div>
                     </div>
                     <div :class="linkMetadata.image ? 'col-8' : 'col-12'">
                         <div class="p-3 d-flex flex-column justify-content-center h-100 bg-soft-light" style="min-height: 120px;">
                             <div class="mb-1 text-secondary font-size-10 fw-bold letter-spacing-1 text-uppercase">{{ linkMetadata.publisher || 'LINK' }}</div>
                             <h6 class="mb-1 text-dark fw-bold text-truncate-2 font-size-14 line-height-1-4">{{ linkMetadata.title }}</h6>
                             <p v-if="linkMetadata.description" class="mb-0 text-secondary font-size-12 text-truncate-2 line-height-1-4">{{ linkMetadata.description }}</p>
                         </div>
                     </div>
                 </div>
             </a>
         </div>

         <!-- Shared Images -->
         <PostImageGrid :images="sharedImages" @open-lightbox="(idx) => openLightbox(idx, 'shared')"></PostImageGrid>
      </div>

      <!-- Link Preview Card (Main Post) -->
      <div v-if="linkMetadata && review.ReviewText && review.ReviewText.includes(linkMetadata.url)" class="mt-3 link-preview-container">
          <a :href="linkMetadata.url" target="_blank" class="text-decoration-none border rounded d-block overflow-hidden bg-white shadow-sm hover-shadow">
              <div class="row g-0">
                  <div v-if="linkMetadata.image" class="col-4 position-relative">
                      <img :src="linkMetadata.image" class="w-100 h-100 object-cover" style="min-height: 120px;">
                      <div v-if="linkMetadata.publisher.includes('SHOPEE')" class="position-absolute bottom-0 end-0 p-1 bg-white rounded-start" style="opacity: 0.9;">
                          <span class="text-orange font-size-10 fw-bold">Shopee</span>
                      </div>
                  </div>
                  <div :class="linkMetadata.image ? 'col-8' : 'col-12'">
                      <div class="p-3 d-flex flex-column justify-content-center h-100 bg-soft-light" style="min-height: 120px;">
                          <div class="mb-1 text-secondary font-size-10 fw-bold letter-spacing-1 text-uppercase">{{ linkMetadata.publisher || 'LINK' }}</div>
                          <h6 class="mb-1 text-dark fw-bold text-truncate-2 font-size-14 line-height-1-4">{{ linkMetadata.title }}</h6>
                          <p v-if="linkMetadata.description" class="mb-0 text-secondary font-size-12 text-truncate-2 line-height-1-4">{{ linkMetadata.description }}</p>
                      </div>
                  </div>
              </div>
          </a>
      </div>

      <!-- Images Grid (Main Post) -->
      <PostImageGrid :images="mainImages" @open-lightbox="(idx) => openLightbox(idx, 'main')"></PostImageGrid>

    <!-- Lightbox Modal -->
    <!-- Lightbox Modal -->
    <Teleport to="body">
        <div v-if="showLightbox" class="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style="z-index: 10000; background-color: black !important;">
            <!-- Close Button -->
            <button class="btn btn-icon position-absolute top-0 end-0 m-3 text-white rounded-circle d-flex align-items-center justify-content-center" 
                    @click="closeLightbox" 
                    style="z-index: 10010; background: #333; width: 40px; height: 40px;">
                <i class="ri-close-line font-size-24"></i>
            </button>
            
            <!-- Prev Button -->
            <button v-if="activeLightboxImages.length > 1" class="btn btn-icon position-absolute start-0 ms-3 text-white rounded-circle d-flex align-items-center justify-content-center" 
                    @click.stop="prevImage" 
                    style="z-index: 10010; background: #333; width: 40px; height: 40px;">
                <i class="ri-arrow-left-s-line font-size-24"></i>
            </button>

            <div class="d-flex flex-column align-items-center w-100 h-100 justify-content-center p-0">
                <div class="flex-grow-1 d-flex align-items-center justify-content-center w-100 position-relative" style="min-height: 0;">
                    <img :src="activeLightboxImages[currentImageIndex]" 
                         style="max-height: 100vh; max-width: 100vw; height: auto; width: auto; min-width: 40%; min-height: 40%; object-fit: contain;">
                </div>
                
                <!-- Thumbnails Bar -->
                <div class="d-flex mb-3 overflow-auto w-100 justify-content-center position-absolute bottom-0" style="height: 80px; z-index: 10010;">
                    <div class="bg-dark bg-opacity-75 rounded-pill p-2 d-flex align-items-center justify-content-center">
                        <img v-for="(img, idx) in activeLightboxImages" :key="idx" 
                             :src="img" 
                             class="img-thumbnail mx-2 cursor-pointer border-0"
                             :class="{'opacity-100 ring-2 ring-primary scale-110': idx === currentImageIndex, 'opacity-50': idx !== currentImageIndex}"
                             style="width: 50px; height: 50px; object-fit: cover; transition: all 0.3s ease;"
                             :style="idx === currentImageIndex ? 'transform: scale(1.3); z-index: 10;' : ''"
                             @click.stop="currentImageIndex = idx">
                    </div>
                </div>
            </div>

            <!-- Next Button -->
            <button v-if="activeLightboxImages.length > 1" class="btn btn-icon position-absolute end-0 me-3 text-white rounded-circle d-flex align-items-center justify-content-center" 
                    @click.stop="nextImage" 
                    style="z-index: 10010; background: #333; width: 40px; height: 40px;">
                <i class="ri-arrow-right-s-line font-size-24"></i>
            </button>
        </div>
    </Teleport>

     <!-- Footer Section -->
      <div class="comment-area mt-3">
        <div class="d-flex justify-content-between align-items-center">
           <!-- 1. Like Block -->
           <div class="like-block cursor-pointer" @click="handleToggleLike">
               <div class="d-flex align-items-center">
                   <div class="like-data">
                       <i :class="isLiked ? 'ri-thumb-up-fill text-primary' : 'ri-thumb-up-line'" class="font-size-20"></i>
                   </div>
                   <div class="total-like-block ms-2">
                       <span class="fw-bold" :class="{'text-primary': isLiked}">{{ likesCount }} Likes</span>
                   </div>
               </div>
           </div>

           <!-- 2. Comment Block (Center) -->
           <div class="total-comment-block cursor-pointer" @click="openCommentModal">
               <span class="fw-bold">{{ totalComments }} Comment{{ totalComments !== 1 ? 's' : '' }}</span>
           </div>

           <!-- 3. Share Block -->
     <div class="share-block d-flex align-items-center feather-icon cursor-pointer" @click="openShareModal">
       <a href="javascript:void(0);" class="d-flex align-items-center text-body">
         <i class="ri-share-line font-size-18"></i>
         <span class="ms-1 fw-bold">Share</span>
       </a>
     </div>
        </div>
        
        <hr class="my-3">

        <!-- Comment Input -->
        <form class="comment-text d-flex align-items-center" action="javascript:void(0);" @submit.prevent="submitComment">
          <div class="input-group position-relative">
             <input type="text" class="form-control rounded-pill bg-soft-primary border-0" 
                    placeholder="Type @ to tag friends"
                    v-model="newCommentText"
                    @input="onCommentInput"
                    :disabled="isSubmittingComment">
             <!-- Enhanced Suggestions Dropdown -->
             <div v-if="showSuggestionsInline && suggestions.length > 0" 
                  class="tag-suggestions-dropdown position-absolute bottom-100 start-0 w-100 shadow-lg mb-2 rounded-3 overflow-hidden border"
                  style="z-index: 1000; max-height: 280px;">
                 <div class="dropdown-header-custom px-3 py-2 d-flex justify-content-between align-items-center">
                     <small class="fw-bold font-size-12">Tag Friends</small>
                     <i class="ri-close-line cursor-pointer font-size-18" @click="showSuggestionsInline = false"></i>
                 </div>
                 <ul class="list-group list-group-flush m-0 flex-grow-1 custom-scrollbar" 
                     style="max-height: 240px; overflow-y: auto;"
                     @scroll="handleFriendScroll">
                     <li v-for="user in suggestions" 
                         :key="user.id" 
                         class="list-group-item list-group-item-action cursor-pointer px-3 py-3 border-0 hover-item transition-all"
                         @click="insertTag(user)">
                         <div class="d-flex align-items-center">
                             <img :src="getAvatar(user.id, user.avatar)" 
                                  class="rounded-circle me-3 shadow-sm" 
                                  style="width: 40px; height: 40px; object-fit: cover;">
                             <div class="flex-grow-1">
                                 <div class="fw-bold font-size-15 mb-0 item-name">{{ user.name }}</div>
                                 
                             </div>
                         </div>
                     </li>
                     <li v-if="loadingMoreFriends" class="list-group-item text-center py-3 border-0">
                         <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
                     </li>
                 </ul>
             </div>
             <div class="input-group-append d-flex align-items-center position-absolute end-0 top-50 translate-middle-y me-3" style="z-index: 5;">
                <a href="javascript:void(0);" class="me-2 text-secondary" @click="submitComment"><i class="ri-send-plane-fill text-primary" v-if="newCommentText.trim()"></i></a>
                <a href="javascript:void();" class="me-2 text-secondary"><i class="ri-link"></i></a>
             </div>
          </div>
        </form>
        </div>
        </div>
        
        <!-- Part 2: Comments List (Right Column) -->
        <div v-if="isDetailView" class="col-lg-4 bg-white d-flex flex-column border-start detail-comment-column h-100">
             <div class="p-3 border-bottom bg-white d-flex justify-content-between align-items-center" style="flex-shrink: 0;">
                 <h6 class="mb-0 fw-bold">Comments ({{ totalComments }})</h6>
                 <div class="btn-group btn-group-sm">
                    <button class="btn p-1 px-2" :class="sortOrder === 'latest' ? 'btn-primary' : 'btn-soft-primary'" @click="setSortOrder('latest')">Newest</button>
                    <button class="btn p-1 px-2" :class="sortOrder === 'oldest' ? 'btn-primary' : 'btn-soft-primary'" @click="setSortOrder('oldest')">Oldest</button>
                </div>
             </div>
             <div class="flex-grow-1 overflow-auto custom-scrollbar p-3" @scroll="handleCommentScroll" style="flex: 1 1 auto; overflow-y: auto;">
                  <div v-if="loadingComments && comments.length === 0" class="text-center py-5">
                       <div class="spinner-border text-primary" role="status"></div>
                  </div>
                  <ul class="list-inline m-0 p-0">
                     <CommentItem v-for="comment in comments" :key="comment.commentId || comment.id" :comment="comment"></CommentItem>
                  </ul>
                  <div v-if="loadingComments && comments.length > 0" class="text-center py-3">
                       <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
                  </div>
                  <div v-if="!hasMoreComments && comments.length > 0" class="text-center py-3 text-secondary font-size-12">
                       End of comments
                  </div>
                  <div v-if="!loadingComments && comments.length === 0" class="text-center py-5 text-secondary">
                       <i class="ri-chat-1-line font-size-32 d-block mb-2"></i>
                       No comments yet.
                  </div>
             </div>
        </div>
      </div>
    </div>

    <!-- Comment Modal (v2.0 - Infinite Scroll) -->
    <div v-if="showModal" class="modal fade show d-block" style="background: rgba(0,0,0,0.5); z-index: 1050;" tabindex="-1" @click.self="closeModal">
      <div class="modal-dialog modal-dialog-centered" style="max-width: 600px;">
        <div class="modal-content" style="max-height: 80vh; display: flex; flex-direction: column;">
          <div class="modal-header d-flex justify-content-between align-items-center" style="flex-shrink: 0;">
            <h5 class="modal-title">Comments ({{ totalComments }})</h5>
            <div class="d-flex align-items-center">
                <div class="btn-group btn-group-sm me-3">
                    <button class="btn" :class="sortOrder === 'latest' ? 'btn-primary' : 'btn-soft-primary'" @click="setSortOrder('latest')">Newest</button>
                    <button class="btn" :class="sortOrder === 'oldest' ? 'btn-primary' : 'btn-soft-primary'" @click="setSortOrder('oldest')">Oldest</button>
                </div>
                <button type="button" class="btn-close btn-close-white" @click="closeModal"></button>
            </div>
          </div>
          <div class="modal-body" @scroll="handleCommentScroll" style="overflow-y: auto; flex: 1 1 auto; max-height: calc(80vh - 140px);">
            <ul class="list-inline m-0 p-0">
                <CommentItem v-for="comment in comments" :key="comment.commentId || comment.id" :comment="comment" />
            </ul>
             <div v-if="loadingComments && comments.length > 0" class="text-center py-2">
                 <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
             </div>
             <div v-if="!hasMoreComments && comments.length > 0" class="text-center py-2 text-secondary font-size-12">
                 End of comments
             </div>
             <div v-if="!loadingComments && comments.length === 0" class="text-center py-3 text-secondary">
                 No comments yet.
             </div>
          </div>
          <div class="modal-footer p-2">
             <div class="d-flex w-100 align-items-center position-relative">
                 <input type="text" class="form-control rounded-pill border-0 bg-soft-primary" 
                        placeholder="Type @ to tag friends" 
                        v-model="newCommentText" 
                        @keyup.enter="submitComment"
                        @input="onCommentInput"
                        :disabled="isSubmittingComment">
                 <!-- Enhanced Suggestions Dropdown (Modal) -->
                <div v-if="showSuggestionsModal && suggestions.length > 0" 
                      class="tag-suggestions-dropdown position-absolute bottom-100 start-0 w-100 shadow-lg mb-2 rounded-3 overflow-hidden border"
                      style="z-index: 1000; max-height: 280px;">
                     <div class="dropdown-header-custom px-3 py-2 d-flex justify-content-between align-items-center">
                         <small class="fw-bold font-size-12">Tag Friends</small>
                         <i class="ri-close-line cursor-pointer font-size-18" @click="showSuggestionsModal = false"></i>
                     </div>
                     <ul class="list-group list-group-flush m-0 flex-grow-1 custom-scrollbar" 
                         style="max-height: 240px; overflow-y: auto;"
                         @scroll="handleFriendScroll">
                         <li v-for="user in suggestions" 
                             :key="user.id" 
                             class="list-group-item list-group-item-action cursor-pointer px-3 py-3 border-0 hover-item transition-all"
                             @click="insertTag(user)">
                             <div class="d-flex align-items-center">
                                 <img :src="getAvatar(user.id, user.avatar)" 
                                      class="rounded-circle me-3 shadow-sm" 
                                      style="width: 40px; height: 40px; object-fit: cover;">
                                 <div class="flex-grow-1">
                                     <div class="fw-bold font-size-15 mb-0 item-name">{{ user.name }}</div>
                                     
                                 </div>
                             </div>
                         </li>
                         <li v-if="loadingMoreFriends" class="list-group-item text-center py-3 border-0">
                             <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
                         </li>
                     </ul>
                 </div>
                 <button class="btn btn-primary rounded-pill ms-2 px-3" 
                         @click="submitComment"
                         :disabled="isSubmittingComment">
                     <i class="ri-send-plane-fill"></i>
                 </button>
             </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Share Modal -->
    <div v-if="showShareModal" class="modal fade show d-block" style="background: rgba(0,0,0,0.5); z-index: 1055;" tabindex="-1" role="dialog" aria-modal="true">
       <div class="modal-dialog modal-fullscreen-sm-down">
          <div class="modal-content">
             <div class="modal-header">
                <h5 class="modal-title" id="post-modalLabel">Share Post</h5>
                <button type="button" class="btn btn-secondary" @click="closeShareModal"><i class="ri-close-fill"></i></button>
             </div>
             <div class="modal-body">
                
                <div class="d-flex align-items-center mb-3">
                  <div class="user-img">
                    <img :src="currentUserAvatar || '/assets/images/user/1.jpg'" alt="userimg" class="avatar-60 rounded-circle img-fluid">
                  </div>
                  <div class="ms-3 w-100">
                      <h5 class="mb-1">{{ currentUserName || 'You' }}</h5>
                      <span class="d-block text-secondary">Share this on your timeline</span>
                  </div>
                </div>

                <form class="post-text" @submit.prevent="confirmShare">
                    <textarea class="form-control rounded mb-3 border-0" style="background: #f0f2f5; min-height: 100px;"
                              v-model="shareContent" placeholder="Say something about this..."></textarea>
                    
                    <div class="mb-3 p-3 rounded border bg-white cursor-pointer" @click="navigateToSharedPost">
                        <div class="d-flex align-items-center mb-2">
                             <img :src="getAvatar(review.ownerID || review.OwnerID, authorAvatar)" class="avatar-30 rounded-circle me-2">
                             <div>
                                  <h6 class="mb-0 font-size-14 text-dark">{{ authorName }}</h6>
                                  <small class="text-secondary font-size-12">{{ formatTime(review.createdAt || review.CreatedAt) }}</small>
                             </div>
                        </div>
                        <p class="font-size-14 text-secondary text-truncate-2 mb-0" v-html="formatContent(review.ReviewText || review.reviewText)"></p>
                    </div>

                    <div class="mb-3 d-flex gap-2">
                      <div class="bg-soft-primary rounded p-3 pointer d-flex align-items-center justify-content-center flex-grow-1" 
                           @click="showFriendPicker = !showFriendPicker">
                          <img src="/assets/images/small/08.png" alt="icon" class="img-fluid me-2" style="height: 20px;">
                          <span class="fw-bold text-primary">Tag Friends</span>
                      </div>
                    </div>

                    <div v-if="selectedFriends.length > 0" class="mb-2 d-flex flex-wrap gap-2">
                        <span v-for="friend in selectedFriends" :key="friend.id" 
                              class="badge bg-soft-primary text-primary p-2 d-flex align-items-center rounded-pill border">
                            <img :src="getAvatar(friend.id, friend.avatar)" class="avatar-20 rounded-circle me-1 border shadow-sm">
                            {{ friend.name }}
                            <i class="ri-close-line ms-1 cursor-pointer font-size-14" @click="toggleFriendTag(friend)"></i>
                        </span>
                    </div>

                    <div v-if="showFriendPicker" class="mb-3 border border-primary rounded p-2 shadow-lg" style="background: var(--card-bg); overflow: hidden; z-index: 100;">
                        <UserSelectionList 
                            :users="friends"
                            :selected-ids="selectedFriendIds"
                            :loading="loadingFriends"
                            title="Tag Friends"
                            placeholder="Search friends..."
                            max-height="200px"
                            @toggle="toggleFriendTag"
                        ></UserSelectionList>
                    </div>

                    <button type="submit" class="btn btn-primary d-block w-100 mt-2" :disabled="isSharing">
                        {{ isSharing ? 'Sharing...' : 'Share Post' }}
                    </button>
                </form>
             </div>
          </div>
       </div>
    </div>

  </div>
</template>

<style scoped>
.cursor-pointer {
    cursor: pointer;
}
.object-cover {
    object-fit: cover;
}
.text-truncate-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.letter-spacing-1 {
    letter-spacing: 0.5px;
}
.hover-shadow {
    transition: all 0.3s ease;
}
.hover-shadow:hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
    transform: translateY(-2px);
}
.link-preview-container {
    position: relative;
    max-width: 100%;
}
.line-height-1-4 {
    line-height: 1.4;
}
.bg-soft-light {
    background-color: var(--bs-light);
}

.image-grid-container-3 {
    height: 480px;
    width: 100%;
}
@media (max-width: 768px) {
    .image-grid-container-3 {
        height: 350px;
    }
}

/* Lightbox specific overrides */
.ring-2 {
    outline: 2px solid var(--bs-primary);
}
.scale-110 {
    transform: scale(1.1);
}

/* Tag Suggestions Dropdown Styles */
.tag-suggestions-dropdown {
    background: var(--card-bg, #ffffff) !important;
    border: 1px solid var(--border-color, rgba(0,0,0,0.1)) !important;
    border-radius: 12px !important;
    animation: slideUp 0.2s ease-out;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 10px 25px rgba(0,0,0,0.1) !important;
}

body.dark-mode .tag-suggestions-dropdown {
    background: #1c1c2b !important; /* Explicit card-bg from themes.css */
    border-color: #2b2b3f !important;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4) !important;
}

.dropdown-header-custom {
    background-color: #50b5ff !important;
    color: white !important;
    padding: 10px 15px;
}

/* List items */
.tag-suggestions-dropdown .list-group-item {
    background: transparent !important;
    color: var(--text-main, #212529) !important;
    border-color: var(--border-color, rgba(0,0,0,0.05)) !important;
    transition: background 0.2s ease;
}

body.dark-mode .tag-suggestions-dropdown .list-group-item {
    color: #e9ecef !important; /* Explicit text-main from themes.css */
}

.hover-item:hover {
    background-color: rgba(80, 181, 255, 0.1) !important;
}

/* Custom scrollbar for tag list */
.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(80, 181, 255, 0.2);
    border-radius: 10px;
}
body.dark-mode .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(80, 181, 255, 0.4);
}

body.dark-mode .btn-close {
    filter: invert(1) grayscale(100%) brightness(200%) !important;
}

/* Text colors that adapt to theme */
.item-name {
    color: var(--text-main, #212529) !important;
}

body.dark-mode .item-name {
    color: #ffffff !important;
}

/* Mobile Optimizations */
@media (max-width: 576px) {
    .tag-suggestions-dropdown {
        bottom: 100% !important; /* Move it above input on mobile too */
        margin-bottom: 5px !important;
        position: absolute !important;
        z-index: 2000 !important;
        border-radius: 12px 12px 12px 12px !important;
        max-height: 250px !important;
        width: 100% !important;
    }
    
    .tag-suggestions-dropdown ul {
        max-height: 200px !important;
    }
}

.transition-all {
    transition: all 0.2s ease;
}

/* Custom scrollbar with theme support */
.tag-suggestions-dropdown ul::-webkit-scrollbar {
    width: 6px;
}

.tag-suggestions-dropdown ul::-webkit-scrollbar-track {
    background: var(--bs-tertiary-bg, #f1f1f1);
}

.tag-suggestions-dropdown ul::-webkit-scrollbar-thumb {
    background: var(--bs-secondary-bg, #888);
    border-radius: 3px;
}

.tag-suggestions-dropdown ul::-webkit-scrollbar-thumb:hover {
    background: var(--bs-secondary, #555);
}

/* Hide body scrollbar when modal is open */
body:has(.modal.show) {
    overflow: hidden !important;
}

/* Hide body scrollbar when in detail view (PostDetail page) - Desktop Only */
@media (min-width: 992px) {
    body:has(.detail-comment-column) {
        overflow: hidden !important;
    }
}

/* Mobile Fixes for Post Detail stacking */
@media (max-width: 991px) {
    .detail-post-column.h-100,
    .detail-comment-column.h-100,
    .card.h-100,
    .card-body.h-100,
    .row.h-100 {
        height: auto !important;
        overflow: visible !important;
    }
    
    .detail-post-column {
        border-right: none !important;
        border-bottom: 1px solid #eee;
    }
    
    .detail-comment-column {
        border-left: none !important;
        min-height: 300px; /* Ensure comment section has basic height */
    }
}
</style>

<style scoped>
.avatar-20 { width: 20px; height: 20px; }
.text-collapsed {
    display: -webkit-box;
    -webkit-line-clamp: 5;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
</style>

<script>
import { getUserProfile } from '../api/auth'
import { getListCommentByReviewID, createAComment } from '../api/comment'
import { toggleLike } from '../api/like'
import { deleteReview, shareReview } from '../api/review'
import { getFriendList } from '../api/friend'
import { getAvatar } from '../utils/avatar'
import { formatTime } from '../utils/time'
import { store } from '../store'
import CommentItem from './CommentItem.vue'
import UserSelectionList from './UserSelectionList.vue'
import PostImageGrid from './PostImageGrid.vue'

export default {
  name: 'ReviewItem',
  components: { CommentItem, UserSelectionList, PostImageGrid },
  props: {
    review: {
      type: Object,
      required: true
    },
    isDetailView: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      authorName: '',
      authorAvatar: null,
      showModal: false,
      comments: [],
      skipComments: 0,
      takeComments: 20,
      hasMoreComments: true,
      loadingComments: false,
      totalComments: 0,
      // Lightbox State
      showLightbox: false,
      currentImageIndex: 0,
      activeLightboxSource: 'main', // 'main' or 'shared'
      newCommentText: '',
      isSubmittingComment: false,
      currentUser: null,
      sortOrder: 'latest', // 'latest' or 'oldest'
      linkMetadata: null,
      isFetchingMetadata: false,
      taggedUsers: [],
      // Like Feature
      isLiked: false,
      likesCount: 0,
      
      // Shared Review
      sharedReview: null,
      sharedAuthorName: '',
      sharedAuthorAvatar: null,

      // Sharing Feature
      showShareModal: false,
      shareContent: '',
      isSharing: false,
      currentUserAvatar: null,
      currentUserName: '',
      // Tag Friend State
      friends: [],
      selectedFriends: [],
      searchFriendQuery: '',
      showFriendPicker: false,
      loadingFriends: false,
      friendsSkip: 0,
      friendsTake: 20,
      hasMoreFriends: true,
      loadingMoreFriends: false,
      suggestions: [],
      showSuggestionsInline: false,
      showSuggestionsModal: false,
      isTextExpanded: false,
      isSharedTextExpanded: false
    }
  },
  watch: {
    showFriendPicker(newVal) {
        if (newVal && this.friends.length === 0) {
            this.fetchFriends()
        }
    }
  },
  async mounted() {
    // Initialize Like State
    this.isLiked = this.review.IsLikedByUser || this.review.isLikedByUser || false
    this.likesCount = this.review.LikeCount || this.review.likeCount || 0
    
    // Initialize Shared Review
    this.sharedReview = this.review.SharedReview || this.review.sharedReview
    if (this.sharedReview) {
        this.fetchSharedAuthor()
    }

    // Check local data first
    const localAvatar = this.review.userAvatar || this.review.UserAvatar || this.review.avatar || this.review.Avatar || this.review.ownerAvatar || this.review.ownerAvatar
    const localName = this.review.userName || this.review.UserName || this.review.authorName || this.review.AuthorName
    
    if (localAvatar) this.authorAvatar = localAvatar
    if (localName) this.authorName = localName

    // Fetch profile if missing or to ensure freshness (optional, but good if local is stale)
    // Only fetch if we really need it or if we suspect local data is partial
    // Owner ID identification (resilient casing)
    const ownerId = this.review.OwnerID || this.review.ownerID || this.review.ownerId || this.review.userId || this.review.UserId
    
    if ((!this.authorAvatar || !this.authorName) && ownerId) {
        try {
            // ownerId is the userid of the poster
            const user = await getUserProfile(ownerId)
            
            if (user) {
                // Adjust based on actual API response structure for User
                const userData = user.data || user
                
                this.authorName = (userData.firstName || userData.lastName) 
                    ? (userData.firstName + ' ' + (userData.lastName || '')).trim() 
                    : (userData.username || userData.Username || 'Unknown')
                
                this.authorAvatar = userData.avatar || userData.Avatar
            }
        } catch (e) {
        }
    }
    // Load comment count immediately
    console.log('[ReviewItem] mounted - calling loadComments, ReviewId:', this.review.ReviewId)
    this.loadComments()
    
    // If Detail View, we might want to ensure we have comments loaded or keep loading logic consistent
    // Actually loadComments above handles the initial fetch. 
    // If isDetailView is true, we want to make sure we show them. 
    // The loadComments call is already there for count, but logic inside handles fetching data.
    
    // Fetch Current User for optimistic commenting
    this.fetchCurrentUser()
    
    // Check for link preview
    this.checkLinkPreview()

    // Parse tagged friends
    this.parseTags()
  },
  computed: {
    selectedFriendIds() {
        return this.selectedFriends.map(f => f.id)
    },
    selectedFriendIds() {
        return this.selectedFriends.map(f => f.id)
    },
    isMainTextLong() {
        return this.review && this.review.ReviewText && (this.review.ReviewText.length > 250 || this.review.ReviewText.split('\n').length > 5);
    },
    isSharedTextLong() {
        if (!this.sharedReview) return false;
        const txt = this.sharedReview.reviewText || this.sharedReview.ReviewText;
        return txt && (txt.length > 250 || txt.split('\n').length > 5);
    },
    // Previously 'images', kept name for backward compatibility inside component logic if needed, but renamed to mainImages for clarity in template
    mainImages() {
      const imgs = []
      if (this.review.ProductImage1) imgs.push(this.resolveImageUrl(this.review.ProductImage1, this.review.OwnerID, this.review.ReviewId))
      if (this.review.ProductImage2) imgs.push(this.resolveImageUrl(this.review.ProductImage2, this.review.OwnerID, this.review.ReviewId))
      if (this.review.ProductImage3) imgs.push(this.resolveImageUrl(this.review.ProductImage3, this.review.OwnerID, this.review.ReviewId))
      if (this.review.ProductImage4) imgs.push(this.resolveImageUrl(this.review.ProductImage4, this.review.OwnerID, this.review.ReviewId))
      if (this.review.ProductImage5) imgs.push(this.resolveImageUrl(this.review.ProductImage5, this.review.OwnerID, this.review.ReviewId))
      return imgs
    },
    // Alias for legacy support if any refs
    images() { return this.mainImages },
    
    sharedImages() {
      if (!this.sharedReview || !this.sharedReview.reviewId && !this.sharedReview.ReviewId) return []
      const imgs = []
      const r = this.sharedReview
      const ownerId = r.ownerID || r.OwnerID
      const reviewId = r.reviewId || r.ReviewId
      
      // Check different casing just in case
      if (r.ProductImage1 || r.productImage1) imgs.push(this.resolveImageUrl(r.ProductImage1 || r.productImage1, ownerId, reviewId))
      if (r.ProductImage2 || r.productImage2) imgs.push(this.resolveImageUrl(r.ProductImage2 || r.productImage2, ownerId, reviewId))
      if (r.ProductImage3 || r.productImage3) imgs.push(this.resolveImageUrl(r.ProductImage3 || r.productImage3, ownerId, reviewId))
      if (r.ProductImage4 || r.productImage4) imgs.push(this.resolveImageUrl(r.ProductImage4 || r.productImage4, ownerId, reviewId))
      if (r.ProductImage5 || r.productImage5) imgs.push(this.resolveImageUrl(r.ProductImage5 || r.productImage5, ownerId, reviewId))
      return imgs
    },
    activeLightboxImages() {
        return this.activeLightboxSource === 'shared' ? this.sharedImages : this.mainImages
    },
    isOwner() {
      if (!this.currentUser) return false
      const myId = this.currentUser.userId || this.currentUser.id || this.currentUser.UserID
      return String(myId) === String(this.review.OwnerID)
    }
  },
  methods: {
    getAvatar,
    formatTime,
    async fetchCurrentUser() {
        try {
            const token = localStorage.getItem('token')
            if (!token) return
            const base64Url = token.split('.')[1]
            const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
            const userId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub || decoded.nameId
            if (userId) {
                const res = await getUserProfile(userId)
                const u = res.data || res
                this.currentUser = u
                this.currentUserAvatar = (u.avatar || u.Avatar) ? this.getAvatar(u.id || u.userId, u.avatar || u.Avatar) : '/assets/images/user/1.jpg'
                this.currentUserName = (u.firstName || u.lastName) 
                    ? `${u.firstName || ''} ${u.lastName || ''}`.trim() 
                    : (u.username || u.Username || 'You')
            }
        } catch (e) {
            console.error('Failed to fetch current user profile', e)
        }
    },
    // --- Mention Logic ---
    async onCommentInput(e) {
        const isModal = Boolean(e.target.closest('.modal'))
        const text = this.newCommentText
        const cursorPosition = e.target.selectionStart
        const lastAt = text.lastIndexOf('@', cursorPosition - 1)
        
        if (lastAt !== -1) {
            const query = text.substring(lastAt + 1, cursorPosition)
            if (!/\s/.test(query)) {
                if (isModal) this.showSuggestionsModal = true
                else this.showSuggestionsInline = true
                
                if (this.friends.length === 0) await this.fetchFriends()
                
                const lowerQuery = query.toLowerCase()
                this.suggestions = this.friends.filter(f => 
                    (f.username || f.Username || '').toLowerCase().includes(lowerQuery) || 
                    (f.name || '').toLowerCase().includes(lowerQuery)
                )
                return
            }
        }
        this.showSuggestionsInline = false
        this.showSuggestionsModal = false
    },
    insertTag(user) {
         const text = this.newCommentText
         // Try to find the input element being used (inline vs modal)
         // Since we attached this to both inputs, we might need to know which one triggered it.
         // But for simplicity, we update the model.
         // Cursor position logic needs the specific input element.
         // We'll rely on locating the focused element or just replace last @.
         
         const input = document.querySelector('input:focus') || document.querySelector('.comment-text input')
         if (!input) return

         const cursorPosition = input.selectionStart
         const lastAt = text.lastIndexOf('@', cursorPosition - 1)
         
         if (lastAt !== -1) {
             const before = text.substring(0, lastAt)
             const after = text.substring(cursorPosition)
             
             // Insert @Name (Display real name to user)
             const tag = `@${user.name} `
             this.newCommentText = before + tag + after
             
             // Track this tag for later ID replacement
             if (!this.taggedUsers.find(u => u.id === user.id)) {
                 this.taggedUsers.push({ id: user.id, name: user.name })
             }
             
             this.showSuggestionsInline = false
             this.showSuggestionsModal = false
             
             this.$nextTick(() => {
                 if (input) {
                     input.focus()
                 }
             })
         }
    },
    async fetchFriends(reset = false) {
        if (this.loadingFriends || this.loadingMoreFriends) return
        if (reset) {
            this.friendsSkip = 0
            this.hasMoreFriends = true
            this.friends = []
        }
        if (!this.hasMoreFriends) return

        if (this.friends.length === 0) this.loadingFriends = true
        else this.loadingMoreFriends = true

        try {
            const res = await getFriendList(this.friendsSkip, this.friendsTake, 2)
            if (res && res.data) {
                const newList = res.data.map(item => ({
                    id: item.friendId, // New field from backend
                    username: item.username,
                    name: `${item.firstName || ''} ${item.lastName || ''}`.trim() || item.username,
                    avatar: item.avatar
                }))
                
                if (reset) this.friends = newList
                else this.friends = [...this.friends, ...newList]

                this.friendsSkip += this.friendsTake
                this.hasMoreFriends = newList.length === this.friendsTake
            } else {
                this.hasMoreFriends = false
            }
        } catch (e) {
            console.error('Fetch friends error:', e)
            this.hasMoreFriends = false
        } finally {
            this.loadingFriends = false
            this.loadingMoreFriends = false
        }
    },
    handleFriendScroll(e) {
        const { scrollTop, scrollHeight, clientHeight } = e.target
        if (scrollTop + clientHeight >= scrollHeight - 20) {
            if (this.hasMoreFriends && !this.loadingMoreFriends) {
                this.fetchFriends()
            }
        }
    },
    getProductImageUrl(imgRaw) {
       // Kept for backward compatibility if called directly
       return this.resolveImageUrl(imgRaw, this.review.OwnerID, this.review.ReviewId)
    },
    resolveImageUrl(imgRaw, ownerId, reviewId) {
        if (!imgRaw) return ''
        if (imgRaw.startsWith('http')) return imgRaw
        
        // Extract filename from path (e.g. Uploads/Reviews/UserID_1/Review_202/1.jpg -> 1.jpg)
        const fileName = imgRaw.split(/[/\\]/).pop()
        
        // Encode for Vietnamese characters support
        const encodedName = encodeURIComponent(fileName)
        
        const baseUrl = import.meta.env.VITE_API_URL || 'https://hoangapi.tryasp.net/api'
        const typeSegment = this.isVideo(fileName) ? 'video' : 'image'
        return `${baseUrl}/Product/${typeSegment}/${ownerId}/${reviewId}/${encodedName}`
    },
    handleImageError(e) {
        e.target.src = '/assets/images/small/img-1.jpg'
    },
    openCommentModal() {
        if (this.isDetailView) return // Don't open modal in detail view
        this.showModal = true
        this.resetComments()
        this.loadComments()
        document.body.style.overflow = 'hidden'
    },
    closeModal() {
        this.showModal = false
        document.body.style.overflow = ''
    },
    resetComments() {
        this.comments = []
        this.skipComments = 0
        this.hasMoreComments = true
    },
    async loadComments() {
        console.log('[ReviewItem] loadComments called - loadingComments:', this.loadingComments, 'hasMoreComments:', this.hasMoreComments)
        if (this.loadingComments || !this.hasMoreComments) {
            console.log('[ReviewItem] loadComments returning early')
            return
        }
        
        try {
            this.loadingComments = true
            const res = await getListCommentByReviewID(this.review.ReviewId, this.skipComments, this.takeComments)
            console.log('[ReviewItem] loadComments response:', res)
            if (res && res.success) {
                let newComments = []
                // Check if response has total field directly or nested
                if (res.total !== undefined) {
                     this.totalComments = res.total
                     newComments = res.data || []
                } else if (res.data && res.data.total !== undefined) {
                     this.totalComments = res.data.total
                     newComments = res.data.data || res.data || []
                } else if (res.data && Array.isArray(res.data)) {
                    newComments = res.data
                }
                
                console.log('[ReviewItem] newComments:', newComments)
                console.log('[ReviewItem] totalComments:', this.totalComments)
                
                if (newComments.length > 0) {
                     this.comments = [...this.comments, ...newComments]
                     this.sortComments() // Keep entire list sorted based on preference
                     this.skipComments += newComments.length
                }
                
                console.log('[ReviewItem] this.comments after update:', this.comments)
                
                if (newComments.length < this.takeComments) {
                    this.hasMoreComments = false
                }
            } else {
                this.hasMoreComments = false
            }
        } catch (e) {
            console.error('[ReviewItem] loadComments error:', e)
            this.hasMoreComments = false
        } finally {
            this.loadingComments = false
        }
    },
    handleCommentScroll(e) {
        const { scrollTop, clientHeight, scrollHeight } = e.target
        if (scrollTop + clientHeight >= scrollHeight - 50) {
            this.loadComments()
        }
    },
    navigateToProfile() {
        const ownerId = this.review.OwnerID || this.review.ownerID || this.review.ownerId || this.review.userId || this.review.UserId
        if (ownerId) {
            this.$router.push('/search-result/' + ownerId)
        }
    },
    formatPrice(price) {
        if (!price) return '0'
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    },
    formatContent(text) {
        if (!text) return ''
        
        // Remove [tags:...] metadata from display
        let displayData = text.replace(/\[tags:[\d,]+\]/g, '').trim()

        // If we have link preview, remove the primary URL from the text as requested by user
        if (this.linkMetadata && this.linkMetadata.url && displayData.includes(this.linkMetadata.url)) {
            // We want to remove the specific URL that is being previewed
            displayData = displayData.replace(this.linkMetadata.url, '').trim()
        }

        // Escape HTML to prevent XSS
        let escaped = displayData
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;')

        // Convert newlines to <br>
        escaped = escaped.replace(/\n/g, '<br>')

        // Detect URLs and wrap in <a> tags
        const urlRegex = /(https?:\/\/[^\s]+)/g
        return escaped.replace(urlRegex, '<a href="$1" target="_blank" class="text-primary text-decoration-underline">$1</a>')
    },
    checkLinkPreview() {
        // Priority 1: Main Post Text
        let text = this.review.ReviewText || this.review.reviewText || ''
        const urlRegex = /(https?:\/\/[^\s]+)/
        let match = text.match(urlRegex)
        
        // Priority 2: Shared Post Text (if main doesn't have a link)
        if (!match && this.sharedReview) {
            text = this.sharedReview.ReviewText || this.sharedReview.reviewText || ''
            match = text.match(urlRegex)
        }

        if (match) {
            this.fetchLinkMetadata(match[0])
        }
    },
    async fetchLinkMetadata(url) {
        if (this.isFetchingMetadata) return
        this.isFetchingMetadata = true
        try {
            // Using Microlink API (Free tier)
            const response = await fetch(`https://api.microlink.io?url=${encodeURIComponent(url)}`)
            const data = await response.json()
            if (data && data.status === 'success') {
                const d = data.data

                const smartDecode = (str) => {
                    if (!str) return ''
                    try {
                        // Check if it looks encoded (contains % followed by hex)
                        if (/%[0-9A-Fa-f]{2}/.test(str)) {
                            return decodeURIComponent(str)
                        }
                    } catch (e) {
                        console.warn('Failed to decode metadata field:', str)
                    }
                    return str
                }

                this.linkMetadata = {
                    url: url,
                    title: smartDecode(d.title),
                    description: smartDecode(d.description),
                    image: d.image?.url || d.logo?.url,
                    publisher: d.publisher || new URL(url).hostname.replace('www.', '').toUpperCase()
                }
            }
        } catch (e) {
            console.error('Failed to fetch link metadata', e)
        } finally {
            this.isFetchingMetadata = false
        }
    },
    parseTags() {
        const text = this.review.ReviewText || ''
        const tagRegex = /\[tags:([\d,]+)\]/
        const match = text.match(tagRegex)
        
        if (match) {
            const rawIds = match[1].split(',')
            this.fetchTaggedProfiles(rawIds)
        }
    },
    async fetchTaggedProfiles(ids) {
        try {
            const profiles = await Promise.all(ids.map(async (id) => {
                try {
                    const res = await getUserProfile(id)
                    if (res?.success && res.data) {
                        return {
                            id: id,
                            name: `${res.data.firstName || ''} ${res.data.lastName || ''}`.trim() || res.data.username || `User ${id}`,
                            avatar: res.data.avatar || res.data.Avatar
                        }
                    }
                } catch (err) {
                }
                return null
            }))
            this.taggedUsers = profiles.filter(p => p !== null)
        } catch (e) {
        }
    },
    isVideo(url) {
        if (!url) return false
        const lower = url.toLowerCase().split('?')[0]
        return ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'].some(ext => lower.endsWith(ext))
    },
    openLightbox(index, source = 'main') {
        const imgs = source === 'shared' ? this.sharedImages : this.mainImages
        // Skip lightbox for videos - they play inline in PostImageGrid
        if (imgs[index] && this.isVideo(imgs[index])) return
        this.currentImageIndex = index
        this.activeLightboxSource = source
        this.showLightbox = true
        document.body.style.overflow = 'hidden'
    },
    closeLightbox() {
        this.showLightbox = false
        document.body.style.overflow = ''
    },
    setSortOrder(order) {
        if (this.sortOrder === order) return
        this.sortOrder = order
        this.sortComments()
    },
    sortComments() {
        if (this.sortOrder === 'latest') {
            // Newest at top (descending timestamp or temporary ID)
            this.comments.sort((a, b) => {
                const dateA = new Date(a.createdAt || a.CreatedDate || a.commentDate || 0)
                const dateB = new Date(b.createdAt || b.CreatedDate || b.commentDate || 0)
                return dateB - dateA
            })
        } else {
            // Oldest at top (ascending)
            this.comments.sort((a, b) => {
                const dateA = new Date(a.createdAt || a.CreatedDate || a.commentDate || 0)
                const dateB = new Date(b.createdAt || b.CreatedDate || b.commentDate || 0)
                return dateA - dateB
            })
        }
    },
    nextImage() {
        this.currentImageIndex = (this.currentImageIndex + 1) % this.images.length
    },
    prevImage() {
        this.currentImageIndex = (this.currentImageIndex - 1 + this.images.length) % this.images.length
    },
    async submitComment() {
        if (!this.newCommentText.trim()) return
        
        // Process text: replace @Real Name with @(userId)
        let textToSubmit = this.newCommentText
        this.taggedUsers.forEach(u => {
            // Replace all instances of @Name with @(ID)
            // We use a regex to ensure we match the full name tag
            const nameToMatch = `@${u.name}`
            if (textToSubmit.includes(nameToMatch)) {
                // Use split/join for simple replacement of all occurrences
                textToSubmit = textToSubmit.split(nameToMatch).join(`@(${u.id})`)
            }
        })

        this.isSubmittingComment = true
        try {
            const payload = {
                ReviewID: this.review.ReviewId,
                ReviewText: textToSubmit
            }
            
            await createAComment(payload)
            
            // Construct local comment object for optimistic update
            const localComment = {
                id: Date.now(), // Temporary ID
                commentText: textToSubmit,
                createdAt: new Date().toISOString(),
                userId: this.currentUser?.id || this.currentUser?.userId,
                userName: this.currentUserName,
                userAvatar: this.currentUser?.avatar || this.currentUser?.Avatar
            }

            // Add to list based on current sort order
            if (this.sortOrder === 'latest') {
                this.comments.unshift(localComment)
            } else {
                this.comments.push(localComment)
            }
            
            this.totalComments++
            this.newCommentText = ''
            this.taggedUsers = []
            
        } catch (e) {
            store.addNotification('Failed to post comment.', 'error')
        } finally {
            this.isSubmittingComment = false
        }
    },
    async handleDelete() {
        const confirmed = await store.showConfirm('Bạn có chắc chắn muốn xóa bài viết này không?')
        if (!confirmed) return
        const rId = this.review.ReviewId || this.review.reviewId || this.review.id || this.review.ReviewID
        
        try {
            const res = await deleteReview(rId)
            if (res && res.success) {
                this.$emit('delete', rId)
            } else {
                store.addNotification(res?.message || 'Xóa bài viết thất bại', 'error')
            }
        } catch (e) {
            store.addNotification(`Lỗi 500: Server từ chối xóa bài viết. (ReviewID: ${rId})`, 'error')
        }
    },
    async handleToggleLike() {
        // Optimistic Update
        const originalLiked = this.isLiked
        const originalCount = this.likesCount

        this.isLiked = !this.isLiked
        this.likesCount += this.isLiked ? 1 : -1
        if (this.likesCount < 0) this.likesCount = 0

        try {
            const res = await toggleLike(this.review.ReviewId)
             // Update with real data from server if available
            if (res) {
                 if (res.isLikedByUser !== undefined) this.isLiked = res.isLikedByUser
                 if (res.likeCount !== undefined) this.likesCount = res.likeCount
            }
        } catch (e) {
            console.error('Toggle like failed', e)
            // Revert
            this.isLiked = originalLiked
            this.likesCount = originalCount
        }
    },
    async fetchSharedAuthor() {
        if (!this.sharedReview) return
        const ownerId = this.sharedReview.ownerID || this.sharedReview.OwnerID
        if (!ownerId) return

        try {
            const user = await getUserProfile(ownerId)
            if (user) {
                const userData = user.data || user
                this.sharedAuthorName = (userData.firstName || userData.lastName) 
                    ? (userData.firstName + ' ' + (userData.lastName || '')).trim() 
                    : (userData.username || userData.Username || 'Unknown')
                this.sharedAuthorAvatar = userData.avatar || userData.Avatar
            }
        } catch (e) {
            console.error('Failed to fetch shared author', e)
        }
    },
    navigateToSharedProfile() {
         const ownerId = this.sharedReview?.ownerID || this.sharedReview?.OwnerID
         if (ownerId) {
             this.$router.push('/search-result/' + ownerId)
         }
    },
    navigateToSharedPost() {
        const sharedId = this.sharedReview?.reviewId || this.sharedReview?.ReviewId || this.sharedReview?.ReviewID
        if (sharedId) {
            this.$router.push('/post/' + sharedId)
        }
    },
    // Sharing Logic
    openShareModal() {
        this.showShareModal = true
        this.shareContent = ''
        this.selectedFriends = []
        this.showFriendPicker = false
    },
    closeShareModal() {
        this.showShareModal = false
    },
    async confirmShare() {
        if (this.isSharing) return
        this.isSharing = true
        try {
            // Append tags
            let finalContent = this.shareContent.trim()
            if (this.selectedFriends.length > 0) {
                const tagIds = this.selectedFriends.map(f => f.id).join(',')
                finalContent += ` [tags:${tagIds}]`
            }

            await shareReview({
                reviewId: this.review.ReviewId,
                content: finalContent
            })
            // Success
            this.showShareModal = false
            store.addNotification('Shared successfully!', 'success')
            // Emit event to refresh feed if needed
            this.$emit('post-shared')
        } catch(e) {
            store.addNotification('Failed to share post.', 'error')
        } finally {
            this.isSharing = false
        }
    },

    async fetchFriends() {
        if (this.loadingFriends) return
        this.loadingFriends = true
        try {
            const token = localStorage.getItem('token')
            if (!token) return
            
            const base64Url = token.split('.')[1]
            const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
            const currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id
             
            const res = await getFriendList(0, 100)
            const rawList = Array.isArray(res) ? res : (res.data || [])
            
            const friendProfiles = await Promise.all(rawList.map(async (f) => {
                const targetId = String(f.senderId || f.SenderId) === String(currentUserId) 
                    ? (f.receiverId || f.ReceiverId) 
                    : (f.senderId || f.SenderId)
                
                try {
                    const profileRes = await getUserProfile(targetId)
                    if (profileRes?.success && profileRes.data) {
                        const u = profileRes.data
                        return {
                            id: targetId,
                            name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username || `User ${targetId}`,
                            avatar: u.avatar || u.Avatar
                        }
                    }
                } catch (err) {}
                return null
            }))
            this.friends = friendProfiles.filter(p => p !== null)
        } catch (e) {
        } finally {
            this.loadingFriends = false
        }
    },
    toggleFriendTag(friend) {
        const index = this.selectedFriends.findIndex(f => f.id === friend.id)
        if (index > -1) {
            this.selectedFriends.splice(index, 1)
        } else {
            this.selectedFriends.push(friend)
        }
    }
  }
}
</script>

<style scoped>
.detail-post-column, 
.detail-comment-column {
    min-height: 800px;
}

.detail-comment-column {
    max-height: 90vh;
}

/* Responsive Fix for Mobile/Tablet */
@media (max-width: 991.98px) {
    .detail-post-column, 
    .detail-comment-column {
        min-height: auto !important;
        max-height: none !important;
    }
    
    .detail-comment-column {
        border-top: 1px solid #eee;
        border-left: none !important;
    }

    /* Reduce the massive gap in comments list on mobile */
    .detail-comment-column .flex-grow-1.overflow-auto {
        max-height: 600px !important;
    }
}

.hover-item:hover {
    background-color: rgba(14, 165, 233, 0.05) !important;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #dee2e6;
    border-radius: 10px;
}

body.dark-mode .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #333;
}
</style>
