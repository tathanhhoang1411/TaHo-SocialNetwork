<template>
  <div class="container py-4">
    <div class="card mb-4">
      <div class="card-header d-flex justify-content-between align-items-center">
        <div class="header-title">
          <h4 class="card-title mb-0">Calendar</h4>
        </div>
        <div class="d-flex align-items-center">
          <button class="btn btn-sm btn-outline-secondary me-2" @click="prevMonth"><i class="ri-arrow-left-s-line"></i></button>
          <div class="px-2 fw-semibold">{{ monthName }} {{ year }}</div>
          <button class="btn btn-sm btn-outline-secondary ms-2" @click="nextMonth"><i class="ri-arrow-right-s-line"></i></button>
          <button class="btn btn-sm btn-primary ms-3" @click="goToday">Today</button>
        </div>
      </div>
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-bordered mb-0">
            <thead>
              <tr class="text-center">
                <th v-for="d in weekdays" :key="d" class="bg-light">{{ d }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(week, wi) in weeks" :key="'w'+wi" class="text-center align-middle">
                <td v-for="day in week" :key="day.key" :class="cellClass(day)" style="height:84px">
                  <div class="d-flex justify-content-between">
                    <span>{{ day.date.getDate() }}</span>
                    <span v-if="isToday(day.date)" class="badge bg-primary">Today</span>
                  </div>
                  <div class="mt-2 text-start">
                    <div v-for="e in eventsFor(day.date)" :key="e.title" class="small text-truncate">
                      <i class="ri-calendar-event-line me-1"></i>{{ e.title }}
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Calendar',
  data() {
    const today = new Date()
    return {
      cursor: new Date(today.getFullYear(), today.getMonth(), 1),
      weekdays: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
      sampleEvents: [
        { date: new Date(today.getFullYear(), today.getMonth(), today.getDate()), title: 'Team Standup' },
        { date: new Date(today.getFullYear(), today.getMonth(), today.getDate()+2), title: 'Design Review' },
        { date: new Date(today.getFullYear(), today.getMonth(), today.getDate()-3), title: 'Release Prep' }
      ]
    }
  },
  computed: {
    month() { return this.cursor.getMonth() },
    year() { return this.cursor.getFullYear() },
    monthName() { return this.cursor.toLocaleString('en-US', { month: 'long' }) },
    weeks() {
      const firstDay = new Date(this.year, this.month, 1)
      const start = new Date(firstDay)
      start.setDate(1 - firstDay.getDay())
      const weeks = []
      for (let w = 0; w < 6; w++) {
        const row = []
        for (let d = 0; d < 7; d++) {
          const date = new Date(start)
          date.setDate(start.getDate() + w*7 + d)
          row.push({ date, key: `${w}-${d}`, inMonth: date.getMonth() === this.month })
        }
        weeks.push(row)
      }
      return weeks
    }
  },
  methods: {
    prevMonth() { this.cursor = new Date(this.year, this.month - 1, 1) },
    nextMonth() { this.cursor = new Date(this.year, this.month + 1, 1) },
    goToday() {
      const t = new Date()
      this.cursor = new Date(t.getFullYear(), t.getMonth(), 1)
    },
    isToday(date) {
      const t = new Date()
      return date.getFullYear() === t.getFullYear() && date.getMonth() === t.getMonth() && date.getDate() === t.getDate()
    },
    cellClass(day) {
      return {
        'text-muted': !day.inMonth,
        'bg-light': !day.inMonth,
        '': day.inMonth
      }
    },
    eventsFor(date) {
      return this.sampleEvents.filter(e => e.date.getFullYear() === date.getFullYear() && e.date.getMonth() === date.getMonth() && e.date.getDate() === date.getDate())
    }
  }
}
</script>
