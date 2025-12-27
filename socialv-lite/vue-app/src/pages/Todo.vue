<template>
  <div class="container py-4">
    <div class="card card-block card-stretch card-height">
      <div class="card-header d-flex justify-content-between align-items-center">
        <div class="header-title">
          <h4 class="card-title mb-0">Todo</h4>
        </div>
        <div class="d-flex align-items-center">
          <input v-model="newTask" type="text" class="form-control form-control-sm me-2" placeholder="New task">
          <button class="btn btn-sm btn-primary" @click="addTask"><i class="ri-add-line"></i> Add</button>
        </div>
      </div>
      <div class="card-body">
        <div class="d-flex justify-content-between mb-3">
          <div>
            <span class="badge bg-primary me-2">{{ remaining }} pending</span>
            <span class="badge bg-success">{{ completed }} done</span>
          </div>
          <div>
            <button class="btn btn-sm btn-outline-secondary me-2" @click="filter='all'">All</button>
            <button class="btn btn-sm btn-outline-secondary me-2" @click="filter='active'">Active</button>
            <button class="btn btn-sm btn-outline-secondary" @click="filter='completed'">Completed</button>
          </div>
        </div>
        <ul class="list-inline p-0 m-0">
          <li v-for="(t, i) in filtered" :key="i" class="d-flex align-items-center justify-content-between mb-3">
            <div class="form-check d-flex align-items-center">
              <input class="form-check-input me-2" type="checkbox" :id="'task'+i" v-model="t.done">
              <label class="form-check-label" :for="'task'+i" :class="{ 'text-decoration-line-through text-muted': t.done }">{{ t.text }}</label>
            </div>
            <div>
              <button class="btn btn-sm btn-outline-secondary me-2" @click="editTask(i)"><i class="ri-pencil-line"></i></button>
              <button class="btn btn-sm btn-outline-danger" @click="removeTask(i)"><i class="ri-delete-bin-line"></i></button>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Todo',
  data() {
    return {
      tasks: [
        { text: 'Design new banner', done: false },
        { text: 'Review pull requests', done: true },
        { text: 'Plan team event', done: false }
      ],
      newTask: '',
      filter: 'all'
    }
  },
  computed: {
    remaining() { return this.tasks.filter(t => !t.done).length },
    completed() { return this.tasks.filter(t => t.done).length },
    filtered() {
      if (this.filter === 'active') return this.tasks.filter(t => !t.done)
      if (this.filter === 'completed') return this.tasks.filter(t => t.done)
      return this.tasks
    }
  },
  methods: {
    addTask() {
      const text = this.newTask && this.newTask.trim()
      if (!text) return
      this.tasks.unshift({ text, done: false })
      this.newTask = ''
    },
    removeTask(i) {
      this.tasks.splice(i, 1)
    },
    editTask(i) {
      const text = prompt('Edit task', this.tasks[i].text)
      if (text !== null) this.tasks[i].text = text.trim() || this.tasks[i].text
    }
  }
}
</script>
