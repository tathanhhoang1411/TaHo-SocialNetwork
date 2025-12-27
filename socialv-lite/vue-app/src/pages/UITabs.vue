<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between">
        <div class="header-title">
          <h4 class="card-title">Tabs</h4>
        </div>
      </div>
      <div class="card-body">
        <ul class="nav nav-tabs" id="demoTabs" role="tablist">
          <li class="nav-item" role="presentation">
            <button class="nav-link active" id="home-tab" data-bs-toggle="tab" data-bs-target="#home" type="button" role="tab">Home</button>
          </li>
          <li class="nav-item" role="presentation">
            <button class="nav-link" id="profile-tab" data-bs-toggle="tab" data-bs-target="#profile" type="button" role="tab">Profile</button>
          </li>
          <li class="nav-item" role="presentation">
            <button class="nav-link" id="contact-tab" data-bs-toggle="tab" data-bs-target="#contact" type="button" role="tab">Contact</button>
          </li>
        </ul>
        <div class="tab-content pt-3" id="demoTabsContent">
          <div class="tab-pane fade show active" id="home" role="tabpanel">Home content</div>
          <div class="tab-pane fade" id="profile" role="tabpanel">Profile content</div>
          <div class="tab-pane fade" id="contact" role="tabpanel">Contact content</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'UITabs' }
</script>

