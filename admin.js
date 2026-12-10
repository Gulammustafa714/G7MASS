// Admin Login Form
const adminLoginForm = document.getElementById("adminLoginForm");

adminLoginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const loginMessage = document.getElementById("loginMessage");

    loginMessage.textContent = "Logging in...";

    try {

        const response = await fetch(
            "https://g7mass-backend.onrender.com/api/admin/login",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    username,
                    password
                })
            }
        );

        const data = await response.json();

        if (response.ok) {

            // Store authentication token for this browser session
            sessionStorage.setItem("adminToken", data.token);

            loginMessage.textContent = "Login successful!";

            loginMessage.style.color = "#22c55e";

            // Open dashboard
            window.location.href = "dashboard.html";

        } else {

            loginMessage.textContent = data.message;
            loginMessage.style.color = "#ef4444";

        }

    } catch (error) {

        console.error("Login error:", error);

        loginMessage.textContent = "Unable to connect to the server.";
        loginMessage.style.color = "#ef4444";

    }

});