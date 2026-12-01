const jwt = require("jsonwebtoken");

// Verify Admin Authentication
function verifyAdmin(req, res, next) {

    const authHeader = req.headers.authorization;

    // Check whether token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            status: "error",
            message: "Access denied. Please login first."
        });
    }

    const token = authHeader.split(" ")[1];

    try {

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.admin = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            status: "error",
            message: "Invalid or expired token."
        });

    }
}

module.exports = verifyAdmin;