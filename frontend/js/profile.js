const API = "http://localhost:5000/api";
const token = localStorage.getItem("token");
const currentUser = JSON.parse(localStorage.getItem("user"));
const profileUserId = localStorage.getItem("viewUser") || currentUser?.id;

document.addEventListener("DOMContentLoaded", () => {
    if (!profileUserId) return alert("No user selected");

    loadProfileInfo();
    loadUserPosts();
});

// Load profile data
async function loadProfileInfo() {
    const container = document.getElementById("profile-info");

    try {
        const isMyProfile = currentUser?.id === profileUserId;

        const res = await fetch(
            isMyProfile ? `${API}/users/me` : `${API}/users/id/${profileUserId}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        const user = await res.json();

        container.innerHTML = `
        <div class="profile-header">
            <img src="/uploads/${user.profilePic || "avatar.png"}" class="round-pic" />
            <div class="profile-meta">
                <h2>${user.username}</h2>
                <p>${user.email}</p>

                ${isMyProfile ? `
                    <button style="border-radius: 10px" onclick="showEditForm()">✏️ Edit Profile</button>
                    <button style="border-radius: 10px" onclick="showPasswordForm()">🔒 Change Password</button>
                ` : `
                    <div id="follow-btn-wrapper">
                        <button>Loading...</button>
                    </div>
                `}

                <button style="border-radius: 10px" onclick="showFollowers('${user._id}')">Followers</button>
                <button style="border-radius: 10px" onclick="showFollowing('${user._id}')">Following</button>
            </div>
        </div>

        ${isMyProfile ? `
            <div id="edit-form" class="hidden">
                <input type="text" id="edit-username" placeholder="New username" value="${user.username}" />
                <input type="file" id="edit-pic" />
                <input type="password" id="edit-password" placeholder="Current password (required)" />
                <button onclick="submitEditForm()">Update Profile</button>
            </div>

            <div id="password-form" class="hidden">
                <input type="password" id="old-pass" placeholder="Old password" />
                <input type="password" id="new-pass" placeholder="New password" />
                <input type="password" id="confirm-pass" placeholder="Confirm new password" />
                <button onclick="updatePassword()">Change Password</button>
            </div>
        ` : ""}`;

        // 🔁 Check follow status if viewing someone else's profile
        if (!isMyProfile && currentUser && token) {
            const followBtnWrapper = document.getElementById("follow-btn-wrapper");

            try {
                const followRes = await fetch(`${API}/followers/check/${user._id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const followData = await followRes.json();
                const isFollowing = followData.isFollowing;

                followBtnWrapper.innerHTML = `
                    <button 
        class="follow-btn ${isFollowing ? 'following' : 'not-following'}"
        onclick="toggleFollow('${user._id}', this)">
        ${isFollowing ? "Following" : "Follow"}
    </button>
                `;
            } catch (err) {
                followBtnWrapper.innerHTML = `<p>Error checking follow status</p>`;
                console.error("Follow check failed", err);
            }
        }

    } catch (err) {
        container.innerHTML = "<p>Error loading profile</p>";
        console.error(err);
    }
}


function showEditForm() {
    document.getElementById("edit-form").classList.toggle("hidden");
}

function showPasswordForm() {
    document.getElementById("password-form").classList.toggle("hidden");
}

// Update profile
async function submitEditForm() {
    const username = document.getElementById("edit-username").value;
    const password = document.getElementById("edit-password").value;
    const profilePic = document.getElementById("edit-pic").files[0];

    const formData = new FormData();
    formData.append("username", username);
    formData.append("password", password);
    if (profilePic) formData.append("profilePic", profilePic);

    try {
        const res = await fetch(`${API}/users/update`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` },
            body: formData
        });

        const data = await res.json();
        if (res.ok) {
            alert("Profile updated");
            localStorage.setItem("user", JSON.stringify(data));
            location.reload();
        } else {
            alert(data.message || "Update failed");
        }
    } catch (err) {
        console.error("Update failed", err);
    }
}

// Change password
async function updatePassword() {
    const oldPassword = document.getElementById("old-pass").value;
    const newPassword = document.getElementById("new-pass").value;
    const confirmPassword = document.getElementById("confirm-pass").value;

    if (newPassword !== confirmPassword) return alert("Passwords do not match");

    try {
        const res = await fetch(`${API}/users/change-password`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ oldPassword, newPassword })
        });

        const data = await res.json();
        if (res.ok) {
            alert("Password changed");
        } else {
            alert(data.message || "Password change failed");
        }
    } catch (err) {
        console.error("Password update error", err);
    }
}

// Load user's posts
async function loadUserPosts() {
    const container = document.getElementById("user-posts");

    try {
        const res = await fetch(`${API}/posts/user/${profileUserId}`);
        const posts = await res.json();

        container.innerHTML = "<div style='display: flex; justify-content: center; '><h2>User Posts</h2></div>";
        posts.forEach(post => {
            const postDiv = document.createElement("div");
            postDiv.className = "post-card";
            postDiv.innerHTML = `
            <p>${post.text}</p>
            ${post.image ? `<img src="/uploads/${post.image}" />` : ""}
            <div>
                ❤️ ${post.likes.length} · <button onclick="goToPost('${post._id}')">💬 Comments</button>
            </div>
        `;
            container.appendChild(postDiv);
        });
    } catch (err) {
        container.innerHTML = "<p>Error loading posts</p>";
    }
}

function goToPost(postId) {
    localStorage.setItem("currentPost", postId);
    window.location.href = "post.html";
}

async function showFollowers(userId) {
    try {
        const res = await fetch(`${API}/followers/of/${userId}`);
        const users = await res.json();
        renderFollowList(users, "Followers");
    } catch (err) {
        console.error(err);
        renderFollowList([], "Error fetching followers");
    }
}

async function showFollowing(userId) {
    try {
        const res = await fetch(`${API}/followers/to/${userId}`);
        const users = await res.json();
        renderFollowList(users, "Following");
    } catch (err) {
        console.error(err);
        renderFollowList([], "Error fetching following");
    }
}

function renderFollowList(users, title) {
    const container = document.getElementById("follow-list");
    container.innerHTML = `<h3>${title}</h3>`;

    if (!users.length) {
        container.innerHTML += "<p>No users found.</p>";
        return;
    }

    const list = document.createElement("ul");
    list.classList.add("follow-ul");

    users.forEach(user => {
        const item = document.createElement("li");
        item.innerHTML = `<a href="#" onclick="goToProfile('${user._id}')">${user.username}</a>`;
        list.appendChild(item);
    });

    container.appendChild(list);
}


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

        if (data.message === "Followed") {
            btn.textContent = "Following";
            btn.classList.remove("not-following");
            btn.classList.add("following");
        } else {
            btn.textContent = "Follow";
            btn.classList.remove("following");
            btn.classList.add("not-following");
        }
    } catch (err) {
        console.error("Follow toggle failed", err);
    }
}
