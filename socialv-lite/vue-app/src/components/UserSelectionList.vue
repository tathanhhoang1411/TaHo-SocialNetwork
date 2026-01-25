<template>
  <div class="user-selection-list">
    <!-- Header/Label Section -->
    <div v-if="title || showCount" class="d-flex justify-content-between align-items-center mb-3">
        <span v-if="title" class="fw-bold text-uppercase font-size-11 letter-spacing-1 text-main">{{ title }}</span>
        <span v-if="showCount" class="badge bg-primary rounded-pill px-3">{{ selectedIds.length }} selected</span>
    </div>

    <!-- Premium Search -->
    <div class="search-box-container mb-3">
        <i class="ri-search-line search-icon"></i>
        <input 
            v-model="searchQuery" 
            type="text" 
            class="search-input" 
            :placeholder="placeholder || 'Search users...'"
        >
    </div>

    <!-- User List -->
    <div class="friend-list-wrapper custom-scrollbar" :style="{ maxHeight: maxHeight || '300px' }">
        <div v-if="loading" class="text-center py-5">
            <div class="spinner-grow text-primary" role="status"></div>
        </div>
        
        <div v-else-if="filteredUsers.length === 0" class="text-center py-5 text-secondary opacity-50">
            <i class="ri-user-search-line font-size-48 d-block mb-3"></i>
            <p class="mb-0 font-size-14">No results found</p>
        </div>

        <div v-else v-for="user in filteredUsers" :key="user.id" 
            class="friend-row d-flex align-items-center p-3 mb-2 rounded-12 cursor-pointer"
            :class="{'row-active': isSelected(user.id)}"
            @click="toggleSelection(user)">
            
            <div class="friend-avatar-wrap">
                <img :src="getAvatar(user.id, user.avatar)" class="rounded-circle avatar-45 border-2 shadow-sm">
            </div>
            
            <div class="ms-3 flex-grow-1 overflow-hidden">
                <h6 class="mb-0 font-size-14 text-main fw-semibold text-truncate">{{ user.name }}</h6>
                <small class="text-secondary font-size-11">
                    {{ user.username ? '@' + user.username : '' }}
                </small>
            </div>
            
            <div class="selection-indicator ms-2">
                <div class="custom-checkbox" :class="{'checked': isSelected(user.id)}">
                    <i v-if="isSelected(user.id)" class="ri-check-line"></i>
                </div>
            </div>
        </div>
    </div>
  </div>
</template>

<script>
import { getAvatar } from '../utils/avatar'

export default {
    name: 'UserSelectionList',
    props: {
        users: {
            type: Array,
            default: () => []
        },
        selectedIds: {
            type: Array,
            default: () => []
        },
        loading: {
            type: Boolean,
            default: false
        },
        title: {
            type: String,
            default: ''
        },
        placeholder: {
            type: String,
            default: 'Search...'
        },
        showCount: {
            type: Boolean,
            default: true
        },
        maxHeight: {
            type: String,
            default: '320px'
        }
    },
    data() {
        return {
            searchQuery: ''
        }
    },
    computed: {
        filteredUsers() {
            if (!this.searchQuery) return this.users
            const q = this.searchQuery.toLowerCase()
            return this.users.filter(u => u.name.toLowerCase().includes(q))
        }
    },
    methods: {
        getAvatar,
        isSelected(id) {
            return this.selectedIds.includes(id)
        },
        toggleSelection(user) {
            this.$emit('toggle', user)
        }
    }
}
</script>

<style scoped>
/* Core Variables & Colors (Scoped to component context, assuming global vars exist) */
.text-main { color: var(--text-main); }
.letter-spacing-1 { letter-spacing: 1px; }

/* Search Box */
.search-box-container {
    position: relative;
    display: flex;
    align-items: center;
}

.search-icon {
    position: absolute;
    left: 14px;
    color: var(--text-muted);
    font-size: 18px;
}

.search-input {
    width: 100%;
    background: var(--body-bg);
    border: 1px solid var(--border-color);
    border-radius: 14px;
    padding: 12px 12px 12px 42px;
    color: var(--text-main);
    font-size: 14px;
    outline: none;
    transition: all 0.2s ease;
}

.search-input:focus {
    border-color: var(--bs-primary);
    background: var(--card-bg);
    box-shadow: 0 4px 12px rgba(var(--bs-primary-rgb), 0.1);
}

/* List Styling */
.friend-list-wrapper {
    overflow-y: auto;
    padding-right: 4px;
}

.friend-row {
    background: transparent;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid transparent;
}

.friend-row:hover {
    background: var(--body-bg);
}

.row-active {
    background: rgba(var(--bs-primary-rgb), 0.08) !important;
    border-color: rgba(var(--bs-primary-rgb), 0.1) !important;
}

.rounded-12 { border-radius: 12px; }
.avatar-45 { width: 45px; height: 45px; object-fit: cover; }

/* Custom Checkbox */
.custom-checkbox {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 2px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    background: var(--card-bg);
}

.custom-checkbox.checked {
    background: var(--bs-primary);
    border-color: var(--bs-primary);
    transform: scale(1.05);
}

.custom-checkbox i {
    color: white;
    font-size: 14px;
}

/* Scrollbar */
.custom-scrollbar::-webkit-scrollbar {
    width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
    background: var(--border-color);
    border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: var(--text-muted);
}
</style>
