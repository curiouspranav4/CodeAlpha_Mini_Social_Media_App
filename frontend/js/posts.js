const API = "http://localhost:5000/api"; // adjust if needed
const user = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

// Load all posts when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
    loadPosts();
    setupCreatePostForm();
});

// Load and render all posts
async function loadPosts() {
    const container = document.getElementById("posts-container");
    container.innerHTML = "<p>Loading posts...</p>";

    try {
        const res = await fetch(`${API}/posts`);
        const posts = await res.json();

        // Shuffle posts randomly
        posts.sort(() => 0.5 - Math.random());

        container.innerHTML = "";
        posts.forEach(post => {
            const postCard = renderPostCard(post);
            container.appendChild(postCard);
        });
    } catch (err) {
        console.error("Error loading posts:", err);
        container.innerHTML = "<p>Error loading posts</p>";
    }
}

// Render a single post card
function renderPostCard(post) {
    const card = document.createElement("div");
    card.className = "post-card";

    const isLiked = post.likes.includes(user?.id);
    const profilePic = post.user.profilePic || "avatar.png";

    card.innerHTML = `
    <div class="post-header">
      <div class="user-info">
        <img style="cursor:pointer" src="/uploads/${profilePic}" class="avatar" onclick="goToProfile('${post.user._id}')">
        <span style="cursor:pointer; text-decoration:underline" onclick="goToProfile('${post.user._id}')">${post.user.username}</span>
      </div>
      <div class="follow-wrapper"></div>
    </div>

    <p>${sanitize(post.text)}</p>
    ${post.image
        ? `<img src="/uploads/${post.image}" class="post-image" onclick="goToPost('${post._id}')">`
        : ""
    }

    <div class="post-actions">
      <button onclick="toggleLike('${post._id}', this)" class="${isLiked ? "liked" : ""}">
        ❤️ ${post.likes.length}
      </button>
      <button onclick="goToPost('${post._id}')">💬 Comment</button>
      <button onclick="copyPostLink('${post._id}')">🔗 Share</button>
    </div>
  `;

    // Check follow status dynamically
    if (user && user.id !== post.user._id) {
        const followWrapper = card.querySelector(".follow-wrapper");
        const followBtn = document.createElement("button");
        followBtn.className = "follow-btn";
        followBtn.textContent = "Loading...";

        fetch(`${API}/followers/check/${post.user._id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then(res => res.json())
            .then(data => {
                followBtn.textContent = data.isFollowing ? "Following" : "Follow";
            })
            .catch(err => {
                followBtn.textContent = "Follow";
                console.error("Follow check failed", err);
            });

        followBtn.onclick = () => toggleFollow(post.user._id, followBtn);
        followWrapper.appendChild(followBtn);
    }

    return card;
}


// Sanitize text to prevent XSS
function sanitize(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Redirect to post.html
function goToPost(id) {
    localStorage.setItem("currentPost", id);
    window.location.href = "post.html";
}

// Redirect to profile.html
function goToProfile(id) {
    const currentUser = JSON.parse(localStorage.getItem("user"));

    if (currentUser?.id === id) {
        // It's the logged-in user's profile — clear the viewUser flag
        localStorage.removeItem("viewUser");
    } else {
        // It's someone else's profile — set their ID
        localStorage.setItem("viewUser", id);
    }

    window.location.href = "profile.html";
}


// Like or unlike a post
async function toggleLike(postId, btn) {
    if (!token) return alert("Please login to like posts.");

    const liked = btn.classList.contains("liked");

    // Optimistically update UI
    let count = parseInt(btn.textContent.match(/\d+/)[0]);
    count = liked ? count - 1 : count + 1;
    btn.textContent = `❤️ ${count}`;
    btn.classList.toggle("liked");

    try {
        await fetch(`${API}/posts/like/${postId}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        // DB updated, no further action needed
    } catch (err) {
        console.error("Like toggle failed:", err);
        // Revert UI if needed (optional)
        btn.textContent = `❤️ ${liked ? count + 1 : count - 1}`;
        btn.classList.toggle("liked");
    }
}


// Follow or unfollow a user
async function toggleFollow(userId, btn) {
    if (!token) return alert("Please login to follow users.");

    try {
        const res = await fetch(`${API}/followers/toggle/${userId}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();
        btn.textContent = data.message === "Followed" ? "Following" : "Follow";
    } catch (err) {
        console.error("Follow failed", err);
    }
}

// Setup post creation logic
function setupCreatePostForm() {
    const form = document.getElementById("create-post-form");
    const btn = document.getElementById("create-post-btn");

    if (!user || !token) {
        if (btn) btn.style.display = "none";            // ✅ Correct assignment
        if (form) form.classList.add("hidden");
        return;
    }

    btn?.addEventListener("click", () => {
        form.classList.toggle("hidden");
    });

    form?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = new FormData(form);

        try {
            const res = await fetch(`${API}/posts`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            const result = await res.json();

            if (res.ok) {
                alert("Post created!");
                form.reset();
                form.classList.add("hidden");
                loadPosts();
            } else {
                alert(result.message || "Failed to create post.");
            }
        } catch (err) {
            console.error("Post creation failed", err);
        }
    });
}


// Share post link
function copyPostLink(postId) {
    const url = `${location.origin}/post.html`;
    navigator.clipboard.writeText(url).then(() => {
        alert("Post link copied!");
    });
}

