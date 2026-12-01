require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

async function createAdmin() {

    try {

        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected!");

        // Read admin credentials from .env
        const username = process.env.ADMIN_USERNAME;
        const password = process.env.ADMIN_PASSWORD;

        if (!username || !password) {
            throw new Error("Admin credentials are missing from .env");
        }

        // Check whether admin already exists
        const existingAdmin = await Admin.findOne({ username });

        if (existingAdmin) {
            console.log("Admin account already exists!");
            return;
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create admin account
        await Admin.create({
            username,
            password: hashedPassword
        });

        console.log("Admin account created successfully!");

    } catch (error) {

        console.error("Admin creation failed:", error.message);

    } finally {

        await mongoose.disconnect();

    }
}

createAdmin();