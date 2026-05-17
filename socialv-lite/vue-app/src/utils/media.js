export function getMediaUrl(path) {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    
    // Base URL for images usually matches the API host
    const imgBase = import.meta.env.VITE_IMG_URL || '';
    
    // Ensure path starts with /
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    
    return `${imgBase}${normalizedPath}`;
}
