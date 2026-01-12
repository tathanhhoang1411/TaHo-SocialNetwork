/**
 * Helper utility to get avatar URL using the new API endpoint
 * @param {string|number} userId - The user's ID
 * @param {string} avatarPath - The avatar path from user profile (e.g., "Uploads/Avatars/user2@gmail.com.jpg")
 * @returns {string} - The avatar URL
 */
export function getAvatar(userId, avatarPath) {
    // 1. Basic Safety: If no path, return default
    if (!avatarPath || typeof avatarPath !== 'string') return '/assets/images/user/1.jpg';

    // 2. Already Processed: If it's a full URL or local asset, return as is
    if (avatarPath.startsWith('http') ||
        avatarPath.startsWith('assets') ||
        avatarPath.startsWith('/assets') ||
        avatarPath.startsWith('/api/') ||
        avatarPath.startsWith('blob:')) {
        return avatarPath;
    }

    // 3. New API Logic: Requires userId and a valid string path
    if (userId && avatarPath) {
        // Extract filename from path like "Uploads/Avatars/user2@gmail.com.jpg"
        let fileName = avatarPath;

        // Remove directory paths if present
        if (avatarPath.includes('/')) {
            const parts = avatarPath.split('/');
            fileName = parts[parts.length - 1];
        } else if (avatarPath.includes('\\')) {
            const parts = avatarPath.split('\\');
            fileName = parts[parts.length - 1];
        }

        // Ensure it's a valid filename with an extension
        const lowerName = fileName.toLowerCase();
        if (fileName.includes('.') && (
            lowerName.endsWith('.jpg') ||
            lowerName.endsWith('.png') ||
            lowerName.endsWith('.jpeg') ||
            lowerName.endsWith('.gif') ||
            lowerName.endsWith('.webp')
        )) {
            // New endpoint: /api/User/avatar/{userId}/{fileName}
            return `${import.meta.env.VITE_API_URL}/User/avatar/${userId}/${fileName}`;
        }
    }

    // 4. Fallback for "Uploads/" paths without a valid userId or standard filenames
    if (avatarPath.startsWith('Uploads/')) {
        return `${import.meta.env.VITE_API_URL}/Chat/images/${avatarPath}`;
    }

    // 5. Absolute fallback
    const baseUrl = import.meta.env.VITE_IMG_URL || '';
    if (baseUrl && !avatarPath.startsWith('/')) {
        return `${baseUrl}/${avatarPath}`;
    }

    return avatarPath;
}
