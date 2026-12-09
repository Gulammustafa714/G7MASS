const express = require("express");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const HackathonRegistration = require("../models/HackathonRegistration");
const HackathonParticipantOTP = require("../models/HackathonParticipantOTP");

const { verifyHackathonParticipant } = require("../middleware/hackathonParticipantAuth");

const router = express.Router();

function generateOTP() {
    return crypto.randomInt(100000, 1000000).toString();
}

function hashOTP(otp) {
    return crypto
        .createHmac("sha256", process.env.OTP_SECRET)
        .update(otp)
        .digest("hex");
}

function compareOTP(otp, storedHash) {
    const inputHash = Buffer.from(hashOTP(otp), "hex");
    const savedHash = Buffer.from(storedHash, "hex");

    return inputHash.length === savedHash.length &&
        crypto.timingSafeEqual(inputHash, savedHash);
}

// SEND PARTICIPANT LOGIN OTP
router.post("/send-otp", async (req, res) => {

    try {

        const email = String(req.body.email || "").trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                status: "error",
                message: "Please enter a valid email address."
            });
        }

        const registration = await HackathonRegistration.findOne({ email });

        if (!registration) {
            return res.status(404).json({
                status: "error",
                message: "No hackathon registration found with this email."
            });
        }

        const existingOTP = await HackathonParticipantOTP.findOne({ email });

        if (existingOTP && existingOTP.updatedAt) {

            const elapsed = Date.now() - existingOTP.updatedAt.getTime();

            if (elapsed < 60000) {
                return res.status(429).json({
                    status: "error",
                    message: `Please wait ${Math.ceil((60000 - elapsed) / 1000)} seconds before requesting another OTP.`
                });
            }
        }

        const otp = generateOTP();

        await HackathonParticipantOTP.findOneAndUpdate(
            { email },
            {
                otpHash: hashOTP(otp),
                expiresAt: new Date(Date.now() + 5 * 60 * 1000),
                attempts: 0,
                isVerified: false
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        const transporter = req.app.locals.transporter;

        if (!transporter) {
            throw new Error("Email service is unavailable.");
        }

        await transporter.sendMail({
            from: process.env.GMAIL_USER,
            to: email,
            subject: "G7MASS Hackathon - Login OTP",
            html: `
                <div style="font-family:Arial;padding:20px;">
                    <h2>G7MASS Hackathon</h2>
                    <p>Your participant login verification code is:</p>
                    <h1 style="letter-spacing:8px;">${otp}</h1>
                    <p>This OTP is valid for 5 minutes.</p>
                    <p>Do not share this code with anyone.</p>
                </div>
            `
        });

        res.json({
            status: "success",
            message: "Login OTP sent successfully."
        });

    } catch (error) {

        console.error("Participant OTP Error:", error.message);

        res.status(500).json({
            status: "error",
            message: "Unable to send OTP. Please try again."
        });

    }
});


// VERIFY PARTICIPANT OTP AND LOGIN
router.post("/verify-otp", async (req, res) => {

    try {

        const email = String(req.body.email || "").trim().toLowerCase();
        const otp = String(req.body.otp || "").trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            !/^\d{6}$/.test(otp)) {

            return res.status(400).json({
                status: "error",
                message: "Please enter a valid email and 6-digit OTP."
            });
        }

        const otpRecord = await HackathonParticipantOTP.findOne({ email });

        if (!otpRecord || otpRecord.expiresAt < new Date()) {
            return res.status(400).json({
                status: "error",
                message: "OTP expired. Please request a new OTP."
            });
        }

        if (otpRecord.isVerified) {
            return res.status(400).json({
                status: "error",
                message: "This OTP has already been used."
            });
        }

        if (otpRecord.attempts >= 5) {
            return res.status(429).json({
                status: "error",
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        if (!compareOTP(otp, otpRecord.otpHash)) {

            otpRecord.attempts += 1;
            await otpRecord.save();

            return res.status(400).json({
                status: "error",
                message: "Incorrect OTP."
            });
        }

        const registration = await HackathonRegistration.findOne({ email });

        if (!registration) {
            return res.status(404).json({
                status: "error",
                message: "Hackathon registration not found."
            });
        }

        otpRecord.isVerified = true;
        await otpRecord.save();

        const token = jwt.sign(
            {
                registrationId: registration._id,
                type: "hackathon-participant"
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            status: "success",
            message: "Login successful.",
            token,
            participant: {
                name: registration.fullName,
                email: registration.email
            }
        });

    } catch (error) {

        console.error("Participant Login Error:", error.message);

        res.status(500).json({
            status: "error",
            message: "Unable to verify OTP."
        });

    }
});


// GET LOGGED-IN PARTICIPANT PROFILE
router.get("/me", verifyHackathonParticipant, async (req, res) => {

    const participant = req.participant;

    res.json({
        status: "success",
        participant: {
            id: participant._id,
            fullName: participant.fullName,
            email: participant.email,
            phone: participant.phone,
            college: participant.college,
            academicYear: participant.academicYear,
            participationType: participant.participationType,
            teamName: participant.teamName,
            teamMembers: participant.teamMembers,
            track: participant.track,
            projectIdea: participant.projectIdea,
            status: participant.status,
            finalistRank: participant.finalistRank,
            createdAt: participant.createdAt
        }
    });

});

module.exports = router;
