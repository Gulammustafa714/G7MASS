// G7MASS USER LOGIN

const API_BASE_URL = "https://g7mass-backend.onrender.com/api/users";

// GET LOGIN FORM ELEMENTS

const loginForm = document.getElementById("loginForm");

const emailInput = document.getElementById("email");

const passwordInput = document.getElementById("password");
// USER LOGIN FUNCTION

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    try {

        const response = await fetch(`${API_BASE_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        // SAVE AUTHENTICATION TOKEN
        localStorage.setItem("g7massUserToken", data.token);

        // SAVE USER DETAILS
        localStorage.setItem("g7massUser", JSON.stringify(data.user));

        alert("Login successful! Welcome to G7MASS.");

        window.location.href = "index.html";

    } catch (error) {

        alert(error.message);

    }

});