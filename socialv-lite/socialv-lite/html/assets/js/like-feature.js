/**
 * SocialV Like Feature Implementation
 * Handles Like/Unlike toggle correctly parsing API response
 */

const API_BASE_URL = 'https://localhost:5001/api';

async function toggleLike(element, reviewId) {
    // 1. Get Token
    const token = localStorage.getItem('token') || '';

    // 2. UI Elements
    // The element passed is the .like-block or .like-container
    const icon = element.querySelector('i');
    const countSpan = element.querySelector('.like-count');

    // 3. Optimistic Update (Immediate Feedback)
    const wasLiked = element.classList.contains('active');

    // Toggle Class locally first for speed
    if (wasLiked) {
        element.classList.remove('active');
        if (icon) {
            icon.classList.remove('ri-thumb-up-fill', 'text-primary');
            icon.classList.add('ri-thumb-up-line');
            icon.style.color = '';
        }
        // approximate count update
    } else {
        element.classList.add('active');
        if (icon) {
            icon.classList.remove('ri-thumb-up-line');
            icon.classList.add('ri-thumb-up-fill', 'text-primary');
            icon.style.color = '#0d6efd';
        }
    }

    // 4. Call API
    try {
        const response = await fetch(`${API_BASE_URL}/Like/ToggleLike`, {
            method: 'POST',
            headers: {
                'accept': '*/*',
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                reviewId: reviewId
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        // 5. Update with Real Data from Server
        // Assuming response is: { isLikedByUser: boolean, likeCount: number }
        // We need to parse JSON. 
        // Note: If API returns 200 OK but empty body, check that.
        // Based on user prompt "response returns LikeCount", so it definitely returns JSON.

        const data = await response.json();

        // Update IsLiked State
        if (data.isLikedByUser) {
            element.classList.add('active');
            if (icon) {
                icon.className = 'ri-thumb-up-fill font-size-20 text-primary';
                icon.style.color = '#0d6efd';
            }
        } else {
            element.classList.remove('active');
            if (icon) {
                icon.className = 'ri-thumb-up-line font-size-20';
                icon.style.color = '';
            }
        }

        // Update Count
        if (countSpan && data.likeCount !== undefined) {
            countSpan.innerText = data.likeCount + ' Likes';
        }

    } catch (error) {
        console.error('Toggle Like Error:', error);
        // Revert UI on failure logic could go here, 
        // but for now we keep the optimistic state or previous state.
        // To be safe, maybe alert?
        // alert('Failed to like post.');
    }
}
