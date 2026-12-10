const forgotPasswordForm = document.getElementById("forgotPasswordForm");
const resetMessage = document.getElementById("resetMessage");

const API_URL = "https://g7mass-backend.onrender.com/api/users";

let resetEmail = "";

forgotPasswordForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = document.getElementById("resetEmail").value.trim();

    const button = document.getElementById("sendResetOTP");

    button.disabled = true;
    button.textContent = "Sending...";

    resetMessage.textContent = "";

    try {

        const response = await fetch(`${API_URL}/forgot-password/send-otp`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to send OTP.");
        }

        resetEmail = email;

        resetMessage.style.color = "#32d5f5";
        resetMessage.textContent =
            "If an eligible account exists, a verification code will be sent.";

        // SHOW RESET FIELDS
        document.getElementById("resetFields")?.remove();

        const resetFields = document.createElement("div");

        resetFields.id = "resetFields";

        resetFields.innerHTML = `
            <input type="text"
                   id="resetOTP"
                   placeholder="6-Digit Verification Code"
                   maxlength="6"
                   inputmode="numeric"
                   autocomplete="one-time-code"
                   required>

            <input type="password"
                   id="newPassword"
                   placeholder="New Password (Minimum 8 Characters)"
                   minlength="8"
                   autocomplete="new-password"
                   required>

            <input type="password"
                   id="confirmPassword"
                   placeholder="Confirm New Password"
                   minlength="8"
                   autocomplete="new-password"
                   required>

            <button type="button" id="resetPasswordBtn">
                Reset Password
            </button>
        `;

        forgotPasswordForm.appendChild(resetFields);

        document.getElementById("resetPasswordBtn")
            .addEventListener("click", resetPassword);

    } catch (error) {

        resetMessage.style.color = "#ff6b6b";
        resetMessage.textContent = error.message;

    } finally {

        button.disabled = false;
        button.textContent = "Resend Verification Code";

    }

});


async function resetPassword() {

    const otp = document.getElementById("resetOTP").value.trim();

    const newPassword = document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const button = document.getElementById("resetPasswordBtn");

    if (!/^\d{6}$/.test(otp)) {
        resetMessage.textContent = "Enter a valid 6-digit OTP.";
        resetMessage.style.color = "#ff6b6b";
        return;
    }

    if (newPassword.length < 8) {
        resetMessage.textContent =
            "Password must contain at least 8 characters.";
        resetMessage.style.color = "#ff6b6b";
        return;
    }

    if (newPassword !== confirmPassword) {
        resetMessage.textContent = "Passwords do not match.";
        resetMessage.style.color = "#ff6b6b";
        return;
    }

    button.disabled = true;
    button.textContent = "Resetting...";

    try {

        const response = await fetch(`${API_URL}/forgot-password/reset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: resetEmail,
                otp,
                newPassword
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Password reset failed.");
        }

        resetMessage.style.color = "#32d5f5";
        resetMessage.textContent =
            "Password reset successful! Redirecting to login...";

        document.getElementById("resetFields").remove();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

    } catch (error) {

        resetMessage.style.color = "#ff6b6b";
        resetMessage.textContent = error.message;

    } finally {

        button.disabled = false;
        button.textContent = "Reset Password";

    }

}