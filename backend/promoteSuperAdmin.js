require("dotenv").config();

const mongoose = require("mongoose");
const Admin = require("./models/Admin");

async function promoteSuperAdmin() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected!");

        // Get existing admin username
        const username = process.env.ADMIN_USERNAME;

        if (!username) {
            throw new Error("ADMIN_USERNAME is missing from .env");
        }

        // Find existing admin account
        const admin = await Admin.findOne({ username });

        if (!admin || !admin.isActive) {
            throw new Error("Active admin account not found.");
        }

        // Check whether another Super Admin exists
        const existingSuperAdmin = await Admin.findOne({
            role: "superadmin"
        });

        if (
            existingSuperAdmin &&
            existingSuperAdmin._id.toString() !== admin._id.toString()
        ) {
            throw new Error("Another Super Admin already exists.");
        }

        // Check current role
        if (admin.role === "superadmin") {
            console.log("This account is already Super Admin.");
            return;
        }

        // Promote existing admin
        admin.role = "superadmin";

        await admin.save();

        console.log("Super Admin account created successfully!");

    } catch (error) {
        console.error("Promotion failed:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

promoteSuperAdmin();