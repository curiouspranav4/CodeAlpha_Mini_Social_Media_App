const API = "http://localhost:5000/api";
const postId = localStorage.getItem("currentPost");
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

document.addEventListener("DOMContentLoaded", () => {
    if (!postId) return alert("No post selected");
    loadPost();
    loadComments();
    setupCommentForm();
});

// Load single post
async function loadPost() {
    const container = document.getElementById("single-post");

    try {
        const res = await fetch(`${API}/posts/id/${postId}`);
        const post = await res.json();

        const isLiked = post.likes.includes(user?.id);
        const profilePic = post.user.profilePic || "avatar.png";

        container.innerHTML = `
      <div class="post-card">
        <div class="post-header">
          <div class="user-info">
            <img src="/uploads/${profilePic}" onclick="goToProfile('${post.user._id}')" />
            <span onclick="goToProfile('${post.user._id}')">${post.user.username}</span>
          </div>
        </div>

        <p>${post.text}</p>
        ${post.image ? `<img src="/uploads/${post.image}" />` : ""}

        <div class="post-actions">
          <button onclick="toggleLike('${post._id}', this)">❤️ ${post.likes.length}</button>
          <button>🔗 Share</button>
        </div>
      </div>
    `;
    } catch (err) {
        container.innerHTML = "<p>Error loading post</p>";
    }
}

// Load comments
async function loadComments() {
    const container = document.getElementById("comment-list");
    try {
        const res = await fetch(`${API}/comments/post/${postId}`);
        const comments = await res.json();

        container.innerHTML = "";
        comments.forEach(c => {
            const div = document.createElement("div");
            div.className = "comment-item";
            div.innerHTML = `
        <div class="user-info">
          <img src="/uploads/${c.user.profilePic || "avatar.png"}" onclick="goToProfile('${c.user._id}')" />
          <strong onclick="goToProfile('${c.user._id}')">${c.user.username}</strong>
        </div>
        <p>${c.text}</p>
      `;
            container.appendChild(div);
        });
    } catch (err) {
        container.innerHTML = "<p>Error loading comments</p>";
        console.error("Error loading comments:", err);
    }
}


// Add comment
function setupCommentForm() {
    const form = document.getElementById("comment-form");
    form.addEventListener("submit", async e => {
        e.preventDefault();
        const text = document.getElementById("comment-text").value;

        if (!token) return alert("Login to comment");

        try {
            const res = await fetch(`${API}/comments/add/${postId}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ text })
            });

            if (res.ok) {
                form.reset();
                loadComments(); // Refresh comments dynamically
            } else {
                const data = await res.json();
                alert(data.message || "Failed to comment");
            }
        } catch (err) {
            console.error("Comment error", err);
        }
    });
}


// Like post
async function toggleLike(postId, btn) {
    if (!token) return alert("Login to like posts.");

    try {
        const res = await fetch(`${API}/posts/like/${postId}`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` }
        });

        const data = await res.json();
        loadPost(); // update like count
    } catch (err) {
        console.error("Like error", err);
    }
}

function goToProfile(userId) {
    localStorage.setItem("viewUser", userId);
    location.href = "profile.html";
}
