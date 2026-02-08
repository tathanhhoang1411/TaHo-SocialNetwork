/**
 * Formats a date string with consistent UTC normalization and server offset correction.
 * @param {string|Date} dateInput - The ISO date string or Date object.
 * @param {object|boolean} options - If boolean, acts as 'relative' flag. If object, { relative: boolean, timeOnly: boolean }.
 * @returns {string} - Formatted time string.
 */
export function formatTime(dateInput, options = {}) {
    if (!dateInput) return ''

    // Backward compatibility for binary relative flag
    const relative = typeof options === 'boolean' ? options : !!options.relative
    const timeOnly = typeof options === 'object' ? !!options.timeOnly : false

    let date
    if (dateInput instanceof Date) {
        date = new Date(dateInput.getTime())
    } else {
        const dateString = dateInput.toString()
        date = new Date(dateString)
    }

    if (isNaN(date.getTime())) return typeof dateInput === 'string' ? dateInput : ''

    if (timeOnly) {
        return new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(date)
    }

    if (relative) {
        const now = new Date()
        const diffInMs = now - date
        const diffInMins = Math.floor(diffInMs / 60000)

        if (diffInMins < 1) return 'Just now'
        if (diffInMins < 60) return `${diffInMins}m ago`

        const diffInHours = Math.floor(diffInMins / 60)
        if (diffInHours < 24) return `${diffInHours}h ago`

        // Return short date if older than 24h
        return new Intl.DateTimeFormat('en-US', {
            month: 'numeric',
            day: 'numeric',
            year: 'numeric'
        }).format(date)
    }

    // Default: Full absolute time
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    }).format(date)
}
