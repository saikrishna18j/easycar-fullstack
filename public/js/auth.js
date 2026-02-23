/* ================= TOAST FUNCTION ================= */

function showToast(message, type = "info") {

    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.innerText = message;
    toast.className = "toast";

    if (type === "success") {
        toast.classList.add("toast-success");
    } else if (type === "error") {
        toast.classList.add("toast-error");
    } else {
        toast.classList.add("toast-info");
    }

    toast.style.display = "block";

    setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}

/* ================= REGISTER ================= */

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();
        const confirmPassword = document.getElementById("confirmPassword")?.value.trim();

        if (!name || !email || !password || !confirmPassword) {
            showToast("All fields are required", "error");
            return;
        }

        if (password.length < 6) {
            showToast("Password must be at least 6 characters", "error");
            return;
        }

        if (password !== confirmPassword) {
            showToast("Passwords do not match", "error");
            return;
        }

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    confirmPassword
                })
            });

            const data = await res.json();

            if (res.ok) {
                showToast(data.msg || "Registered successfully!", "success");
                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1500);
            } else {
                showToast(data.msg || "Registration failed", "error");
            }

        } catch (err) {
            showToast("Server error", "error");
        }
    });
}

/* ================= LOGIN ================= */

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        if (!email || !password) {
            showToast("All fields required", "error");
            return;
        }

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (data.token) {
                localStorage.setItem("token", data.token);

                showToast("Login successful!", "success");

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1200);

            } else {
                showToast(data.msg || "Invalid credentials", "error");
            }

        } catch (err) {
            showToast("Server error", "error");
        }
    });
}

/* ================= TOGGLE PASSWORD ================= */

function togglePassword(fieldId) {

    const input = document.getElementById(fieldId);
    if (!input) return;

    if (input.type === "password") {
        input.type = "text";
    } else {
        input.type = "password";
    }
}