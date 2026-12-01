const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();
const Contact = require("./models/Contact");
const Admin = require("./models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const verifyAdmin = require("./middleware/auth");

const app = express();
app.use(cors({
    origin: "http://127.0.0.1:5500"
}));
app.use(express.json());

const PORT = 5000;
// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
    });

// First API route
app.get("/", (req, res) => {
    res.send("Welcome to G7MASS Backend!");
});
app.get("/api", (req, res) => {
    res.json({
        message: "Welcome to G7MASS API",
        status: "success",
        company: "G7MASS"
    });
});
// Contact Form API
// Contact Form API
// Contact Form API
app.post("/api/contact", async (req, res) => {

    try {

        const { name, email, subject, message } = req.body;

        // Validate submitted information
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                status: "error",
                message: "All fields are required."
            });
        


        }

        // Save contact information in MongoDB
        const newContact = new Contact({
            name,
            email,
            subject,
            message
        });

        await newContact.save();

        // Send success response
        res.status(201).json({
            status: "success",
            message: "Thank you for contacting G7MASS! Your message has been saved.",
        });

    } catch (error) {

        console.error("Contact form error:", error);

        res.status(500).json({
            status: "error",
            message: "Something went wrong. Please try again later."
        });

    }

});
    

   // Admin Login API
app.post("/api/admin/login", async (req, res) => {

    try {

        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                status: "error",
                message: "Username and password are required."
            });
        }

        // Find admin account
        const admin = await Admin.findOne({ username });

        if (!admin) {
            return res.status(401).json({
                status: "error",
                message: "Invalid username or password."
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                status: "error",
                message: "Invalid username or password."
            });
        }

        // Generate authentication token
        const token = jwt.sign(
            { adminId: admin._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(200).json({
            status: "success",
            message: "Admin login successful!",
            token
        });

    } catch (error) {

        console.error("Admin login error:", error.message);

        res.status(500).json({
            status: "error",
            message: "Login failed. Please try again."
        });

    }

});

// Get All Contact Messages (Admin Only)
app.get("/api/admin/contacts", verifyAdmin, async (req, res) => {
    try {
        const contacts = await Contact.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            status: "success",
            total: contacts.length,
            contacts
        });

    } catch (error) {
        console.error("Fetch contacts error:", error.message);

        res.status(500).json({
            status: "error",
            message: "Unable to fetch contact messages."
        });
    }
});
// Delete Contact Message (Admin Only)
app.delete("/api/admin/contacts/:id", verifyAdmin, async (req, res) => {
    try {
        const deletedContact = await Contact.findByIdAndDelete(
            req.params.id
        );

        if (!deletedContact) {
            return res.status(404).json({
                status: "error",
                message: "Contact message not found."
            });
        }

        res.status(200).json({
            status: "success",
            message: "Contact message deleted successfully!"
        });

    } catch (error) {
        console.error("Delete contact error:", error.message);

        res.status(500).json({
            status: "error",
            message: "Unable to delete contact message."
        });
    }
});
// Update Contact Message Read Status (Admin Only)
app.patch("/api/admin/contacts/:id/read", verifyAdmin, async (req, res) => {
    try {
        const { isRead } = req.body;

        if (typeof isRead !== "boolean") {
            return res.status(400).json({
                status: "error",
                message: "isRead must be true or false."
            });
        }

        const updatedContact = await Contact.findByIdAndUpdate(
            req.params.id,
            { isRead },
            { new: true, runValidators: true }
        );

        if (!updatedContact) {
            return res.status(404).json({
                status: "error",
                message: "Contact message not found."
            });
        }

        res.status(200).json({
            status: "success",
            message: "Message status updated successfully.",
            contact: updatedContact
        });

    } catch (error) {
        console.error("Update contact status error:", error.message);

        res.status(500).json({
            status: "error",
            message: "Unable to update message status."
        });
    }
});
// Start the server
app.listen(PORT, () => {
    console.log(`G7MASS Backend running at http://localhost:${PORT}`);
});