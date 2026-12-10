const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const UserOTP = require("../models/UserOTP");
const PasswordResetOTP = require("../models/PasswordResetOTP");

const { verifyUser } = require("../middleware/userAuth");
const router = express.Router();

// OTP GENERATION
function generateOTP() {
    return crypto.randomInt(100000, 1000000).toString();
}

// OTP HASHING
function hashOTP(otp) {
    return crypto
        .createHmac("sha256", process.env.OTP_SECRET)
        .update(otp)
        .digest("hex");
}

// CONSTANT-TIME OTP COMPARISON
function compareOTP(otp, storedHash) {
    const submittedHash = Buffer.from(hashOTP(otp), "hex");
    const savedHash = Buffer.from(storedHash, "hex");

    return submittedHash.length === savedHash.length &&
        crypto.timingSafeEqual(submittedHash, savedHash);
}

// EMAIL NORMALIZATION
function normalizeEmail(email) {
    return email.trim().toLowerCase();
}
// SEND REGISTRATION OTP
router.post("/send-otp", async (req, res) => {

    try {

        const { email } = req.body;

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                status: "error",
                message: "Please enter a valid email address."
            });
        }

        const normalizedEmail = normalizeEmail(email);

        // CHECK EXISTING ACCOUNT
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                status: "error",
                message: "An account with this email already exists."
            });
        }

        // CHECK OTP RESEND COOLDOWN
      console.log("OTP DEBUG 3: Checking OTP cooldown");

const existingOTP = await UserOTP.findOne({
    email: normalizedEmail
});

console.log("OTP DEBUG 4: OTP cooldown check completed");

        if (existingOTP && existingOTP.updatedAt) {

            const elapsed = Date.now() - existingOTP.updatedAt.getTime();

            if (elapsed < 60000) {
                return res.status(429).json({
                    status: "error",
                    message: "Please wait before requesting another OTP."
                });
            }
        }

        // GENERATE OTP
        const otp = generateOTP();

        // SAVE HASHED OTP
        console.log("OTP DEBUG 5: Saving OTP in MongoDB");
        await UserOTP.findOneAndUpdate(
            { email: normalizedEmail },
            {
                otpHash: hashOTP(otp),
                expiresAt: new Date(Date.now() + 5 * 60 * 1000),
                attempts: 0,
                isVerified: false
            },
            {
                upsert: true,
                new: true,
                setDefaultsOnInsert: true
            }
        );
  console.log("OTP DEBUG 6: OTP saved in MongoDB");
       // SEND EMAIL USING RESEND
const sendEmail = req.app.locals.sendEmail;

if (!sendEmail) {
    throw new Error("Email service is unavailable.");
}
console.log("OTP DEBUG 7: Sending email through Resend");
await sendEmail({
    to: normalizedEmail,
    subject: "G7MASS Account Verification",
    text: `Your G7MASS registration OTP is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`
});

        return res.status(200).json({
            status: "success",
            message: "Registration OTP sent successfully."
        });

    } catch (error) {

        console.error("Registration OTP error:", error.message);

        return res.status(500).json({
            status: "error",
            message: "Unable to send registration OTP."
        });

    }

});
// VERIFY REGISTRATION OTP
router.post("/verify-otp", async (req, res) => {

    try {

        const { email, otp } = req.body;

        if (!email || !otp || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                status: "error",
                message: "Please enter a valid 6-digit OTP."
            });
        }

        const normalizedEmail = normalizeEmail(email);

        // FIND OTP RECORD
        const otpRecord = await UserOTP.findOne({
            email: normalizedEmail
        });

        if (!otpRecord || otpRecord.expiresAt <= new Date()) {
            return res.status(400).json({
                status: "error",
                message: "OTP is invalid or expired."
            });
        }

        if (otpRecord.isVerified) {
            return res.status(400).json({
                status: "error",
                message: "Email is already verified."
            });
        }

        // LIMIT INCORRECT ATTEMPTS
        if (otpRecord.attempts >= 5) {
            return res.status(429).json({
                status: "error",
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        // CHECK OTP
        const isValid = compareOTP(otp, otpRecord.otpHash);

        if (!isValid) {

            await UserOTP.updateOne(
                { _id: otpRecord._id },
                { $inc: { attempts: 1 } }
            );

            return res.status(400).json({
                status: "error",
                message: "Incorrect OTP."
            });
        }

        // MARK EMAIL VERIFIED
        otpRecord.isVerified = true;
        await otpRecord.save();

        return res.status(200).json({
            status: "success",
            message: "Email verified successfully!"
        });

    } catch (error) {

        console.error("User OTP verification error:", error.message);

        return res.status(500).json({
            status: "error",
            message: "Unable to verify OTP."
        });

    }

});
// CREATE NEW USER ACCOUNT
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // VALIDATION
        if (!name || !email || !password) {
            return res.status(400).json({
                status: "error",
                message: "All fields are required."
            });
        }

        const cleanName = name.trim();
        const normalizedEmail = normalizeEmail(email);

        if (cleanName.length < 2 || cleanName.length > 100) {
            return res.status(400).json({
                status: "error",
                message: "Name must be between 2 and 100 characters."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                status: "error",
                message: "Please enter a valid email address."
            });
        }

        if (typeof password !== "string" || password.length < 8 || password.length > 72) {
            return res.status(400).json({
                status: "error",
                message: "Password must be between 8 and 72 characters."
            });
        }

        // CHECK EMAIL VERIFICATION
        const otpRecord = await UserOTP.findOne({
            email: normalizedEmail,
            isVerified: true,
            expiresAt: { $gt: new Date() }
        });

        if (!otpRecord) {
            return res.status(403).json({
                status: "error",
                message: "Please verify your email before creating an account."
            });
        }

        // CHECK EXISTING USER
       console.log("OTP DEBUG 1: Checking existing user");

const existingUser = await User.findOne({
    email: normalizedEmail
});

console.log("OTP DEBUG 2: Existing user check completed");

        if (existingUser) {
            return res.status(409).json({
                status: "error",
                message: "An account with this email already exists."
            });
        }

        // HASH PASSWORD
        const hashedPassword = await bcrypt.hash(password, 12);

        // CREATE USER
        const newUser = await User.create({
            name: cleanName,
            email: normalizedEmail,
            password: hashedPassword,
            isEmailVerified: true
        });

        // DELETE USED OTP
        await UserOTP.deleteOne({
            _id: otpRecord._id
        });

        return res.status(201).json({
            status: "success",
            message: "Your G7MASS account has been created successfully!",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                status: "error",
                message: "An account with this email already exists."
            });
        }

        console.error("User registration error:", error.message);

        return res.status(500).json({
            status: "error",
            message: "Unable to create your account."
        });
    }
});
// USER LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                status: "error",
                message: "Email and password are required."
            });
        }

        const normalizedEmail = normalizeEmail(email);

        // FIND USER WITH PASSWORD
        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user || !user.isActive || !user.isEmailVerified) {
            return res.status(401).json({
                status: "error",
                message: "Invalid email or password."
            });
        }

        // VERIFY PASSWORD
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                status: "error",
                message: "Invalid email or password."
            });
        }

        // GENERATE JWT TOKEN
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            status: "success",
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("User login error:", error.message);

        return res.status(500).json({
            status: "error",
            message: "Unable to login."
        });
    }
});
// SEND PASSWORD RESET OTP
router.post("/forgot-password/send-otp", async (req, res) => {

    try {

        const { email } = req.body;

        if (!email || typeof email !== "string") {
            return res.status(400).json({
                status: "error",
                message: "Please enter a valid email address."
            });
        }

        const normalizedEmail = normalizeEmail(email);

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                status: "error",
                message: "Please enter a valid email address."
            });
        }

        // CHECK ACTIVE VERIFIED USER
        const user = await User.findOne({
            email: normalizedEmail,
            isActive: true,
            isEmailVerified: true
        });

        // Generic response to avoid revealing registered emails
        const genericResponse = {
            status: "success",
            message: "If an eligible account exists, a verification code will be sent."
        };

        if (!user) {
            return res.status(200).json(genericResponse);
        }

        // CHECK 60-SECOND COOLDOWN
        const existingOTP = await PasswordResetOTP.findOne({
            email: normalizedEmail
        });

        if (existingOTP) {

            const timeSinceCreation =
                Date.now() - existingOTP.createdAt.getTime();

            if (timeSinceCreation < 60000) {
                return res.status(200).json(genericResponse);
            }
        }

        // GENERATE OTP
        const otp = generateOTP();

        const otpHash = hashOTP(otp);

        // SAVE OTP
        await PasswordResetOTP.findOneAndUpdate(
            { email: normalizedEmail },
            {
                $set: {
                    otpHash,
                    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
                    attempts: 0
                }
            },
            {
                upsert: true,
                new: true,
                setDefaultsOnInsert: true
            }
        );

        // SEND EMAIL
        const sendEmail = req.app.locals.sendEmail;

        if (!sendEmail) {
            throw new Error("Email service is unavailable.");
        }

        await sendEmail({
            to: normalizedEmail,
            subject: "G7MASS Password Reset Verification",
            text: `Your G7MASS password reset OTP is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`
        });

        return res.status(200).json(genericResponse);

    } catch (error) {

        console.error("Password reset OTP error:", error.message);

        return res.status(500).json({
            status: "error",
            message: "Unable to process your request right now."
        });

    }

});


// RESET PASSWORD USING OTP
router.post("/forgot-password/reset", async (req, res) => {

    try {

        const { email, otp, newPassword } = req.body;

        if (
            !email ||
            typeof email !== "string" ||
            !otp ||
            typeof otp !== "string" ||
            !/^\d{6}$/.test(otp) ||
            typeof newPassword !== "string"
        ) {
            return res.status(400).json({
                status: "error",
                message: "Please provide valid reset details."
            });
        }

        const normalizedEmail = normalizeEmail(email);

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                status: "error",
                message: "Invalid email address."
            });
        }

        if (
            newPassword.length < 8 ||
            Buffer.byteLength(newPassword, "utf8") > 72
        ) {
            return res.status(400).json({
                status: "error",
                message: "Password must be at least 8 characters and within the supported length."
            });
        }

        // FIND RESET OTP
        const otpRecord = await PasswordResetOTP.findOne({
            email: normalizedEmail
        });

        if (!otpRecord || otpRecord.expiresAt <= new Date()) {
            return res.status(400).json({
                status: "error",
                message: "OTP is invalid or expired. Please request a new one."
            });
        }

        // LIMIT WRONG ATTEMPTS
        if (otpRecord.attempts >= 5) {
            return res.status(429).json({
                status: "error",
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        // VERIFY OTP
        const isValid = compareOTP(otp, otpRecord.otpHash);

        if (!isValid) {

            await PasswordResetOTP.updateOne(
                {
                    _id: otpRecord._id,
                    attempts: { $lt: 5 }
                },
                {
                    $inc: { attempts: 1 }
                }
            );

            return res.status(400).json({
                status: "error",
                message: "Incorrect OTP."
            });
        }

        // CONSUME OTP ONCE
        const consumedOTP = await PasswordResetOTP.deleteOne({
            _id: otpRecord._id,
            otpHash: otpRecord.otpHash,
            expiresAt: { $gt: new Date() },
            attempts: { $lt: 5 }
        });

        if (consumedOTP.deletedCount !== 1) {
            return res.status(400).json({
                status: "error",
                message: "OTP is invalid, expired, or already used."
            });
        }

        // HASH NEW PASSWORD
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        // UPDATE USER PASSWORD
        const updatedUser = await User.findOneAndUpdate(
            {
                email: normalizedEmail,
                isActive: true,
                isEmailVerified: true
            },
            {
                $set: {
                    password: hashedPassword
                }
            },
            {
                new: true
            }
        );

        if (!updatedUser) {
            return res.status(400).json({
                status: "error",
                message: "Unable to reset password. Please try again."
            });
        }

        return res.status(200).json({
            status: "success",
            message: "Your password has been reset successfully. Please login."
        });

    } catch (error) {

        console.error("Password reset error:", error.message);

        return res.status(500).json({
            status: "error",
            message: "Unable to reset password right now."
        });

    }

});
// GET LOGGED-IN USER DETAILS

router.get("/me", verifyUser, (req, res) => {

    return res.status(200).json({
        status: "success",
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email
        }
    });

});
// 6. EXPORT ROUTER
module.exports = router;