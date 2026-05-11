/**
 * Formats user's display name based on LastName + FirstName.
 * Falls back to username if both are empty.
 * @param {Object} user - The user object containing firstName, lastName, username
 * @returns {string} Formatted name
 */
export function formatFullName(user) {
    if (!user) return 'Người dùng';
    
    const firstName = user.firstName || user.FirstName || '';
    const lastName = user.lastName || user.LastName || '';
    const username = user.username || user.Username || '';

    if (lastName || firstName) {
        return `${lastName} ${firstName}`.trim();
    }
    
    return username || 'Người dùng';
}
