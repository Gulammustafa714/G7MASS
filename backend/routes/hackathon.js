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
// REGISTRATION TEMPORARILY CLOSED
// ===============================
// HACKATHON REGISTRATION CLOSED
// ===============================

router.post("/register", (req, res) => {

    return res.status(503).json({
        success: false,
        registrationClosed: true,
        message: "G7MASS Hackathon registrations are currently closed. Stay tuned for updates!"
    });

});

module.exports = router;