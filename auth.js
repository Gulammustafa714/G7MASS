// G7MASS USER AUTHENTICATION

const API_BASE_URL = "https://g7mass-backend.onrender.com/api/users";

// EMAIL VERIFICATION STATUS
let emailVerified = false;

// GET REGISTRATION FORM ELEMENTS
const registerForm = document.getElementById("registerForm");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const sendOtpBtn = document.getElementById("sendOtpBtn");
const verifyOtpBtn = document.getElementById("verifyOtpBtn");

const otpSection = document.getElementById("otpSection");
const otpInput = document.getElementById("otp");

const registerBtn = document.getElementById("registerBtn");
const authMessage = document.getElementById("authMessage");


// SEND REGISTRATION OTP

sendOtpBtn.addEventListener("click", async () => {

    const email = emailInput.value.trim();

    if (!email) {
        authMessage.textContent = "Please enter your email address.";
        return;
    }

    try {

        sendOtpBtn.disabled = true;
        sendOtpBtn.textContent = "Sending OTP...";

        const response = await fetch(`${API_BASE_URL}/send-otp`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        authMessage.textContent = "OTP sent successfully! Check your email.";

        otpSection.hidden = false;

    } catch (error) {

        authMessage.textContent = error.message;

    } finally {

        sendOtpBtn.disabled = false;
        sendOtpBtn.textContent = "Send Verification OTP";

    }

});


// VERIFY REGISTRATION OTP

verifyOtpBtn.addEventListener("click", async () => {

    const email = emailInput.value.trim();
    const otp = otpInput.value.trim();

    if (!/^\d{6}$/.test(otp)) {
        authMessage.textContent = "Please enter a valid 6-digit OTP.";
        return;
    }

    try {

        verifyOtpBtn.disabled = true;
        verifyOtpBtn.textContent = "Verifying...";

        const response = await fetch(`${API_BASE_URL}/verify-otp`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, otp })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        emailVerified = true;

        otpInput.disabled = true;
        emailInput.disabled = true;

        verifyOtpBtn.textContent = "Email Verified ✓";
        authMessage.textContent = "Email verified successfully!";

        registerBtn.disabled = false;

    } catch (error) {

        authMessage.textContent = error.message;

        verifyOtpBtn.disabled = false;
        verifyOtpBtn.textContent = "Verify Email";

    }

});


// CREATE G7MASS USER ACCOUNT

registerForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (!emailVerified) {
        authMessage.textContent = "Please verify your email first.";
        return;
    }

    if (password !== confirmPassword) {
        authMessage.textContent = "Passwords do not match.";
        return;
    }

    try {

        registerBtn.disabled = true;
        registerBtn.textContent = "Creating Account...";

        const response = await fetch(`${API_BASE_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        authMessage.textContent = "Account created successfully! Redirecting to login...";

        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

    } catch (error) {

        authMessage.textContent = error.message;

        registerBtn.disabled = false;
        registerBtn.textContent = "Create Account";

    }

});