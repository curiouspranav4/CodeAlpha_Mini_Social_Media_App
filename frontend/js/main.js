document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();

  const currentPage = window.location.pathname.split("/").pop();
  if ((currentPage === "index.html" || currentPage === "") && !localStorage.getItem("token")) {
    window.location.href = "login.html";
  }

  const sideNav = document.getElementById("side-nav");
  if (sideNav) sideNav.classList.add("hidden");
});

// Render header
function renderHeader() {
  const header = document.getElementById("main-header");
  const user = JSON.parse(localStorage.getItem("user"));

  header.innerHTML = `
    <div class="logo">
      ${user
      ? `<img src="/uploads/${user.profilePic || 'avatar.png'}" class="user-pic" id="go-my-profile" />`
      : `<strong>🌐 Social</strong>`}
    </div>
    <nav>
      <a href="index.html">Home</a>
      ${user ? `
        <a href="#" onclick="location.href='profile.html'">My Posts</a>
        <a href="#" onclick="logout()">Logout</a>
        <button onclick="toggleSideNav()">☰</button>
      ` : `
        <a href="login.html">Login</a>
      `}
    </nav>
  `;

  // ✅ Ensure profile logo always loads your own profile
  if (user) {
    document.getElementById("go-my-profile")?.addEventListener("click", () => {
      localStorage.removeItem("viewUser"); // ← this is key
      window.location.href = "profile.html";
    });
  }
}



// Render footer
function renderFooter() {
  const footer = document.getElementById("main-footer");
  footer.innerHTML = `
    <div>
      <a style="color:skyblue" href="#">FAQ</a> | 
      <h5>📞: <a style="color:skyblue" href="tel:+918171293032">+91 8171293032</a> </br> 📧: <a style="color:skyblue" href="mailto:ramusharma15236@gmail.com">support@social.com </a> </h4> | 
      <a target="_blank" style="color:skyblue" href="https://www.instagram.com/_sharma_ji_726?igsh=MWN5Nmx1c3VlOWZlOQ==">Instagram</a> | 
      <a target="_blank" style="color:skyblue" href="https://www.linkedin.com/in/pranav-sharma-70a240238?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app">LinkedIn</a> | 
      <a style="color:skyblue" href="#">Help</a> | 
      <a style="color:skyblue" href="#">Posts</a> | 
      <a style="color:skyblue" href="#">Terms</a>
    </div>
    <small>&copy; ${new Date().getFullYear()} Social Media App</small>
  `;
}

function toggleSideNav() {
  const nav = document.getElementById("side-nav");
  nav.classList.toggle("show");
  nav.classList.toggle("hidden");
}


function logout() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
  localStorage.removeItem("viewUser");
  localStorage.removeItem("currentPost");
  alert("Logged out");
  window.location.href = "login.html"; // ✅ Redirect to Login Page after clearing token
}



document.addEventListener("click", function (e) {
  const nav = document.getElementById("side-nav");
  const toggleBtn = e.target.closest("button");
  if (!nav.contains(e.target) && !toggleBtn) {
    nav.classList.remove("show");
    nav.classList.add("hidden");
  }
});

