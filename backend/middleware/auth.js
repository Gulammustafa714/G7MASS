const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const mongoose = require("mongoose");
// Verify Admin Authentication
async function verifyAdmin(req, res, next) {

    const authHeader = req.headers.authorization;
    // Check JWT secret configuration
if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing.");

    return res.status(500).json({
        status: "error",
        message: "Server authentication is not configured."
    });
}

    // Check whether token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            status: "error",
            message: "Access denied. Please login first."
        });
    }

  const token = authHeader.slice(7).trim();

if (!token) {
    return res.status(401).json({
        status: "error",
        message: "Authentication token is missing."
    });
}

    try {

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

      // Validate admin ID inside the token
if (
    !decoded.adminId ||
    !mongoose.Types.ObjectId.isValid(decoded.adminId)
) {
    return res.status(401).json({
        status: "error",
        message: "Invalid authentication token."
    });
}

// Check whether admin account is still active
const admin = await Admin.findOne({
    _id: decoded.adminId,
    isActive: true
});

if (!admin) {
    return res.status(401).json({
        status: "error",
        message: "Admin account is inactive or no longer exists."
    });
}

req.admin = {
    _id: admin._id,
    username: admin.username,
    role: admin.role,
    permissions: admin.permissions
};

next();
   } catch (error) {

    console.error("Authentication Error:", error.message);

    if (error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError") {
        return res.status(401).json({
            status: "error",
            message: "Invalid or expired token."
        });
    }

    return res.status(500).json({
        status: "error",
        message: "Authentication service temporarily unavailable."
    });

}
}

// Verify Super Admin Role
function requireSuperAdmin(req, res, next) {
    if (!req.admin || req.admin.role !== "superadmin") {
        return res.status(403).json({
            status: "error",
            message: "Access denied. Super Admin privileges required."
        });
    }

    next();
}
// Check Admin Permission
function requirePermission(permission) {
    return (req, res, next) => {

        // Super Admin always has full access
        if (req.admin && req.admin.role === "superadmin") {
            return next();
        }

        // Check regular Admin permission
        if (!req.admin || !req.admin.permissions?.[permission]) {
            return res.status(403).json({
                status: "error",
                message: "Access denied. You don't have permission."
            });
        }

        next();
    };
}

module.exports = {
    verifyAdmin,
    requireSuperAdmin,
    requirePermission
};
