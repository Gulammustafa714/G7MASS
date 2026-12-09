const jwt = require("jsonwebtoken");
const User = require("../models/User");

const verifyUser = async (req, res, next) => {

    try {

        // GET TOKEN FROM HEADER
        const authHeader = req.headers.authorization;

       if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
        status: "error",
        message: "Please login first to submit the contact form."
    });
}

        const token = authHeader.split(" ")[1];
        if (!token || token === "null" || token === "undefined") {
    return res.status(401).json({
        status: "error",
        message: "Please login first to submit the contact form."
    });
}

        // VERIFY JWT TOKEN
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // CHECK USER ID
        if (!decoded.userId) {
            return res.status(401).json({
                status: "error",
                message: "Invalid user token."
            });
        }

        // FIND USER IN DATABASE
        const user = await User.findById(decoded.userId);

        if (!user || !user.isActive || !user.isEmailVerified) {
            return res.status(401).json({
                status: "error",
                message: "User account is unavailable or unverified."
            });
        }

        // ATTACH USER TO REQUEST
        req.user = user;

        next();

    } catch (error) {

        return res.status(401).json({
            status: "error",
            message: "Invalid or expired login session."
        });

    }

};

module.exports = { verifyUser };