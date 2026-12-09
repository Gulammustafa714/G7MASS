const express = require("express");
const router = express.Router();

const HackathonRegistration = require("../models/HackathonRegistration");
// Admin Authentication
const {
    verifyAdmin,
    requirePermission
} = require("../middleware/auth");
const allowedTracks = [
    "AI & Machine Learning",
    "Web & App Development",
    "Cybersecurity",
    "Cloud Computing",
    "Business Innovation",
    "IT & Technology Services",
    "Open Innovation"
];
// ADMIN: GET ALL HACKATHON REGISTRATIONS
router.get(
    "/admin/registrations",
    verifyAdmin,
    requirePermission("viewHackathon"),
    async (req, res) => {

        try {

            const registrations = await HackathonRegistration
                .find()
                .sort({ createdAt: -1 })
                .lean();

            return res.status(200).json({
                success: true,
                total: registrations.length,
                registrations
            });

        } catch (error) {

            console.error("Hackathon Admin Error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to load hackathon registrations."
            });

        }
    }
);


// ADMIN: GET HACKATHON STATISTICS
router.get(
    "/admin/stats",
    verifyAdmin,
    requirePermission("viewHackathon"),
    async (req, res) => {

        try {

            const [
                total,
                solo,
                team,
                finalists
            ] = await Promise.all([

                HackathonRegistration.countDocuments(),

                HackathonRegistration.countDocuments({
                    participationType: "Solo"
                }),

                HackathonRegistration.countDocuments({
                    participationType: "Team"
                }),

                HackathonRegistration.countDocuments({
                    status: "Finalist"
                })

            ]);

            return res.status(200).json({
                success: true,
                stats: {
                    total,
                    solo,
                    team,
                    finalists
                }
            });

        } catch (error) {

            console.error("Hackathon Stats Error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to load hackathon statistics."
            });

        }
    }
);
// REGISTER PARTICIPANT
router.post("/register", async (req, res) => {

    try {

        const {
            fullName,
            email,
            phone,
            college,
            academicYear,
            participationType,
            teamName,
            teamMembers,
            track,
            projectIdea
        } = req.body;

        // Required field validation
        if (
            !fullName?.trim() ||
            !email?.trim() ||
            !phone?.trim() ||
            !college?.trim() ||
            !academicYear ||
            !participationType ||
            !track
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        // Indian mobile number validation
        if (!/^[6-9]\d{9}$/.test(phone.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit Indian mobile number."
            });
        }

        // Participation validation
        if (!["Solo", "Team"].includes(participationType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid participation type."
            });
        }

        // Track validation
        if (!allowedTracks.includes(track)) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid hackathon track."
            });
        }

        // Team validation
        if (participationType === "Team") {

            const members = (teamMembers || "")
                .split("\n")
                .map(member => member.trim())
                .filter(Boolean);

            if (!teamName?.trim() || members.length < 1 || members.length > 3) {
                return res.status(400).json({
                    success: false,
                    message: "Team must have a name and 1–3 additional members besides the team leader."
                });
            }
        }

        // Save registration
        const registration = await HackathonRegistration.create({

            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            college: college.trim(),
            academicYear,
            participationType,
            teamName: participationType === "Team" ? teamName.trim() : "",
            teamMembers: participationType === "Team" ? teamMembers.trim() : "",
            track,
            projectIdea: projectIdea || ""

        });

        return res.status(201).json({
            success: true,
            message: "Hackathon registration submitted successfully!",
            registrationId: registration._id
        });

    } catch (error) {

        console.error("Hackathon Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again later."
        });

    }

});

module.exports = router;