const jwt = require("jsonwebtoken");
const HackathonRegistration = require("../models/HackathonRegistration");

const verifyHackathonParticipant = async (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                status: "error",
                message: "Please login to access your participant dashboard."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (
            !decoded.registrationId ||
            decoded.type !== "hackathon-participant"
        ) {
            return res.status(401).json({
                status: "error",
                message: "Invalid participant token."
            });
        }

        const participant = await HackathonRegistration.findById(
            decoded.registrationId
        );

        if (!participant) {
            return res.status(401).json({
                status: "error",
                message: "Hackathon registration not found."
            });
        }

        req.participant = participant;

        next();

    } catch (error) {

        return res.status(401).json({
            status: "error",
            message: "Invalid or expired participant session."
        });

    }
};

module.exports = { verifyHackathonParticipant };