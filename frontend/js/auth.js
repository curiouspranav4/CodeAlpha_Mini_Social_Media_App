const API = "http://localhost:5000/api";

// ---------------------- LOGIN ----------------------
const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", async e => {
        e.preventDefault();

        const formData = new FormData(loginForm);
        const emailOrUsername = formData.get("emailOrUsername");
        const password = formData.get("password");

        if (!emailOrUsername || !password) {
            alert("Please fill in both fields.");
            return;
        }

        try {
            const res = await fetch(`${API}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ emailOrUsername, password })
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));
                window.location.href = "index.html";
            } else {
                alert(data.message || "Login failed");
            }
        } catch (err) {
            console.error("Login error:", err);
            alert("Something went wrong during login.");
        }
    });
}

// ---------------------- REGISTER ----------------------
const registerForm = document.getElementById("register-form");
if (registerForm) {
    registerForm.addEventListener("submit", async e => {
        e.preventDefault();

        const formData = new FormData(registerForm);
        const username = formData.get("username");
        const email = formData.get("email");
        const password = formData.get("password");
        const confirmPassword = formData.get("confirmPassword");

        if (!username || !email || !password || !confirmPassword) {
            alert("Please fill in all fields.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        try {
            const res = await fetch(`${API}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password, confirmPassword })
            });

            const data = await res.json();

            if (res.ok) {
                alert("Registration successful. Please log in.");
                window.location.href = "login.html";
            } else {
                alert(data.message || "Registration failed");
            }
        } catch (err) {
            console.error("Registration error:", err);
            alert("Something went wrong during registration.");
        }
    });
}
