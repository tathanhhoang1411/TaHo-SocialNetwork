/**
 * Helper utility to get avatar URL using the new API endpoint
 * @param {string|number} userId - The user's ID (may be Conversation ID or prefixed)
 * @param {string} avatarPath - The avatar path from user profile (e.g., "Uploads/Avatars/User_23/file.jpg")
 * @returns {string} - The avatar URL
 */
export function getAvatar(userId, avatarPath) {
    // 1. Basic Safety: If no path, return default
    if (!avatarPath || typeof avatarPath !== 'string') return '/assets/images/user/1.jpg';

    // 2. Already Processed or Static Local Assets
    // We check for /User/avatar/ to prevent double-processing and double-encoding
    if (avatarPath.startsWith('http') ||
        avatarPath.includes('/User/avatar/') ||
        avatarPath.includes('User/avatar/') ||
        avatarPath.startsWith('assets') ||
        avatarPath.startsWith('/assets') ||
        avatarPath.startsWith('blob:') ||
        avatarPath.startsWith('/api/')) {
        return avatarPath;
    }

    // 3. Robust fileName extraction
    let fileName = avatarPath;
    if (avatarPath.includes('/')) {
        const parts = avatarPath.split('/');
        fileName = parts[parts.length - 1];
    } else if (avatarPath.includes('\\')) {
        const parts = avatarPath.split('\\');
        fileName = parts[parts.length - 1];
    }

    // 4. Robust userId detection with Path Priority
    // We prioritize extraction from path (e.g. User_23) because sometimes the passed
    // userId is a Conversation ID (e.g. 101) instead of the actual User ID.
    let targetId = null;

    // Hint 1: Extract from path folder pattern
    const folderMatch = avatarPath.match(/User_(\d+)/i);
    if (folderMatch) {
        targetId = folderMatch[1];
    }

    // Hint 2: Use passed userId if no folder hint found in path
    if (!targetId) {
        targetId = userId;
        // Strip "user" prefix if present (e.g., "user23" -> "23")
        if (targetId && typeof targetId === 'string' && targetId.toLowerCase().startsWith('user')) {
            targetId = targetId.substring(4);
        }
    }

    // Final Validation of targetId
    const isValidId = (id) => id !== undefined && id !== null && id !== 'undefined' && id !== 'null' && id !== '';
    if (!isValidId(targetId)) {
        targetId = 1; // Safe fallback as suggested by the user
    }

    // 5. Construct final endpoint URL with URL Encoding
    const baseUrl = import.meta.env.VITE_API_URL || '/api';

    // IMPORTANT: Encode the filename to handle spaces/Vietnamese characters
    const encodedFileName = encodeURIComponent(fileName);

    return `${baseUrl}/User/avatar/${targetId}/${encodedFileName}`;
}
