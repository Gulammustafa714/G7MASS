const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();
const hackathonRoutes = require("./routes/hackathon");
const hackathonParticipantAuthRoutes = require("./routes/hackathonParticipantAuth");
const Contact = require("./models/Contact");
const EmailOTP = require("./models/EmailOTP");
const Admin = require("./models/Admin");
const User = require("./models/User");
const ActivityLog = require("./models/ActivityLog");

// Save Admin Activity
async function logAdminActivity(admin, action, description, targetId = null) {
    try {
        await ActivityLog.create({
            adminId: admin._id,
            adminUsername: admin.username,
            adminRole: admin.role || "admin",
            action,
            description,
            targetId
        });
    } catch (error) {
        console.error("Activity Log Error:", error.message);
    }
}
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
    verifyAdmin,
    requireSuperAdmin,
    requirePermission
} = require("./middleware/auth");
const { verifyUser } = require("./middleware/userAuth");
const { rateLimit } = require("express-rate-limit");
const helmet = require("helmet");
const { body, validationResult } = require("express-validator");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
// Generate a secure 6-digit OTP
function generateOTP() {
    return crypto.randomInt(100000, 1000000).toString();
}

// Hash OTP using a secret key
function hashOTP(otp) {
    return crypto
        .createHmac("sha256", process.env.OTP_SECRET)
        .update(otp)
        .digest("hex");
}
const app = express();
// G7MASS AI Routes
const aiRoutes = require("./routes/ai");
// G7MASS USER AUTH ROUTES
const userAuthRoutes = require("./routes/userAuth");

const careersRoutes = require("./routes/Careers");
// Gmail SMTP Configuration
// RESEND EMAIL CONFIGURATION
async function sendEmail({ to, subject, text }) {
    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
           from: "G7MASS <verify@g7mass.com>",
            to: [to],
            subject,
            text
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Resend email failed");
    }

    return data;
}

// Make email function available to routes
app.locals.sendEmail = sendEmail;
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
    }
});
// MAKE TRANSPORTER AVAILABLE TO USER AUTH ROUTES
app.locals.transporter = transporter;
// Test Gmail SMTP Connection
transporter.verify()
    .then(() => {
        console.log("Gmail SMTP connected successfully!");
    })
    .catch((error) => {
        console.error("Gmail SMTP connection failed:", error.message);
    });
// Apply security headers
app.use(helmet());
const allowedOrigins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "https://g7mass-frontend.onrender.com",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        console.log("CORS REQUEST ORIGIN:", origin);
console.log("ALLOWED ORIGINS:", allowedOrigins);
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    }
}));
app.use(express.json());
app.use("/api/hackathon", hackathonRoutes);
app.use(
    "/api/hackathon/participant",
    hackathonParticipantAuthRoutes
);
// Register G7MASS AI API
app.use("/api/ai", aiRoutes);
// REGISTER G7MASS USER AUTH API
app.use("/api/users", userAuthRoutes);
app.use("/api/careers", careersRoutes);

const PORT = process.env.PORT || 5000;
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
// Limit OTP requests
const otpRequestLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        status: "error",
        message: "Too many OTP requests. Please try again later."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

// Send Email OTP API
app.post("/api/send-otp", [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Please enter a valid email address.")
], otpRequestLimiter, async (req, res) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            status: "error",
            message: "Please enter a valid email address."
        });
    }

    try {

        const email = req.body.email.trim().toLowerCase();
// Check OTP resend cooldown
const existingOTP = await EmailOTP.findOne({ email });

if (existingOTP && existingOTP.updatedAt) {

    const timeSinceLastOTP =
        Date.now() - existingOTP.updatedAt.getTime();

    const cooldown = 60 * 1000;

    if (timeSinceLastOTP < cooldown) {

        const remainingSeconds = Math.ceil(
            (cooldown - timeSinceLastOTP) / 1000
        );

        return res.status(429).json({
            status: "error",
            message: `Please wait ${remainingSeconds} seconds before requesting another OTP.`
        });
    }
}
        // Generate OTP
        const otp = generateOTP();

        // Store hashed OTP
        await EmailOTP.findOneAndUpdate(
            { email },
            {
                otpHash: hashOTP(otp),
                expiresAt: new Date(Date.now() + 5 * 60 * 1000),
                attempts: 0,
                isVerified: false
            },
            {
                upsert: true,
                new: true,
                setDefaultsOnInsert: true
            }
        );

        // Send OTP email
       await sendEmail({
    to: email,
    subject: "G7MASS Email Verification",
    text: `Your G7MASS verification code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`
});

        res.status(200).json({
            status: "success",
            message: "Verification code sent to your email."
        });

    } catch (error) {

        console.error("OTP sending error:", error.message);

        res.status(500).json({
            status: "error",
            message: "Unable to send verification code. Please try again."
        });

    }
});
// Limit OTP verification attempts
const otpVerifyLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        status: "error",
        message: "Too many verification attempts. Please try again later."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

// Verify Email OTP API
app.post("/api/verify-otp", [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Invalid email address."),

    body("otp")
        .trim()
        .matches(/^\d{6}$/)
        .withMessage("OTP must contain exactly 6 digits.")

], otpVerifyLimiter, async (req, res) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            status: "error",
            message: "Invalid email or OTP format."
        });
    }

    try {

        const email = req.body.email.trim().toLowerCase();
        const otp = req.body.otp.trim();

        const otpRecord = await EmailOTP.findOne({ email });

        if (!otpRecord || otpRecord.expiresAt <= new Date()) {
            return res.status(400).json({
                status: "error",
                message: "OTP is invalid or expired."
            });
        }

        if (otpRecord.isVerified) {
            return res.status(400).json({
                status: "error",
                message: "Email is already verified."
            });
        }

        if (otpRecord.attempts >= 5) {
            return res.status(429).json({
                status: "error",
                message: "Too many incorrect OTP attempts."
            });
        }

        const submittedHash = Buffer.from(hashOTP(otp), "hex");
        const storedHash = Buffer.from(otpRecord.otpHash, "hex");

        const isValid =
            submittedHash.length === storedHash.length &&
            crypto.timingSafeEqual(submittedHash, storedHash);

        if (!isValid) {

            await EmailOTP.updateOne(
                { _id: otpRecord._id },
                { $inc: { attempts: 1 } }
            );

            return res.status(400).json({
                status: "error",
                message: "Incorrect OTP. Please try again."
            });
        }

        otpRecord.isVerified = true;
        await otpRecord.save();

        res.status(200).json({
            status: "success",
            message: "Email verified successfully!"
        });

    } catch (error) {

        console.error("OTP verification error:", error.message);

        res.status(500).json({
            status: "error",
            message: "Unable to verify OTP. Please try again."
        });

    }
});
// Limit contact form submissions
const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: {
        status: "error",
        message: "Too many contact submissions. Please try again after 15 minutes."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

// Contact Form API
// Contact Form API
// Contact Form API
app.post("/api/contact", [

    body("name")
        .trim()
        .notEmpty().withMessage("Name is required.")
        .isLength({ max: 100 }).withMessage("Name is too long."),

    body("email")
        .trim()
        .isEmail().withMessage("Please enter a valid email address."),

    body("subject")
        .trim()
        .notEmpty().withMessage("Subject is required.")
        .isLength({ max: 150 }).withMessage("Subject is too long."),

    body("message")
        .trim()
        .notEmpty().withMessage("Message is required.")
        .isLength({ max: 2000 }).withMessage("Message is too long.")

], verifyUser, contactLimiter, async (req, res) => {
        // Check contact form validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            status: "error",
            message: "Please check your input.",
            errors: errors.array()
        });
    }

    try {

        const { name, email, subject, message } = req.body;

        // Validate submitted information
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                status: "error",
                message: "All fields are required."
            });
        }
   // Normalize email
const normalizedEmail = email.trim().toLowerCase();
// Ensure contact email matches logged-in user's email
if (normalizedEmail !== req.user.email) {
    return res.status(403).json({
        status: "error",
        message: "Please use your registered account email to contact G7MASS."
    });
}

// Save contact information in MongoDB
const newContact = new Contact({
    name,
    email: normalizedEmail,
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

      return res.status(500).json({
    status: "error",
    message: "Something went wrong. Please try again later."
});

    }

});

    // Limit repeated admin login attempts
const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 5, // Maximum 5 attempts
    message: {
        status: "error",
        message: "Too many login attempts. Please try again after 15 minutes."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});
// Get Dashboard Statistics (Super Admin Only)
app.get(
    "/api/admin/dashboard-stats",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {
        try {

            const [
                totalUsers,
                totalContacts,
                readContacts,
                unreadContacts,
                totalAdmins,
                totalActivities,
                recentActivity
            ] = await Promise.all([

                User.countDocuments(),

                Contact.countDocuments(),

                Contact.countDocuments({
                    isRead: true
                }),

                Contact.countDocuments({
                    isRead: false
                }),

                Admin.countDocuments(),

                ActivityLog.countDocuments({
                    isArchived: { $ne: true }
                }),

                ActivityLog.find({
                    isArchived: { $ne: true }
                })
                    .sort({ createdAt: -1 })
                    .limit(5)

            ]);

            res.status(200).json({
                status: "success",

                stats: {
                    totalUsers,
                    totalContacts,
                    readContacts,
                    unreadContacts,
                    totalAdmins,
                    totalActivities
                },

                recentActivity

            });

        } catch (error) {

            console.error("Dashboard Statistics Error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to fetch dashboard statistics."
            });

        }
    }
);
   // Admin Login API
app.post("/api/admin/login", adminLoginLimiter, async (req, res) => {
    try {

      const username = req.body.username?.trim();
const password = req.body.password;

       if (
    !username ||
    !password ||
    username.length > 100 ||
    password.length > 128
) {
    return res.status(400).json({
        status: "error",
        message: "Invalid login input."
    });
}


        // Find admin account
       const admin = await Admin.findOne({
    username,
    isActive: true
});
 if (!admin) {

    try {
        await ActivityLog.create({
            adminId: null,
            adminUsername: username,
            action: "ADMIN_LOGIN_FAILED",
            description: "Failed login attempt for an unknown or inactive account."
        });
    } catch (error) {
        console.error("Failed Login Log Error:", error.message);
    }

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

    await logAdminActivity(
        admin,
        "ADMIN_LOGIN_FAILED",
        `Failed login attempt for Admin: ${admin.username}.`,
        admin._id
    );

    return res.status(401).json({
        status: "error",
        message: "Invalid username or password."
    });
}

      // Check JWT secret configuration
if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing from environment variables.");

    return res.status(500).json({
        status: "error",
        message: "Server authentication is not configured."
    });
}

// Generate authentication token
const token = jwt.sign(
    {
        adminId: admin._id,
        role: admin.role
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
);
// Record Successful Admin Login
await logAdminActivity(
    admin,
    "ADMIN_LOGIN_SUCCESS",
    `Admin ${admin.username} logged in successfully.`,
    admin._id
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
app.get(
    "/api/admin/contacts",
    verifyAdmin,
    requirePermission("viewContacts"),
    async (req, res) => {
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
app.delete(
    "/api/admin/contacts/:id",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {
    try {
        const deletedContact = await Contact.findByIdAndDelete(
            req.params.id
        );
        // Record Contact Deletion Activity
await logAdminActivity(
    req.admin,
    "CONTACT_DELETED",
    "Deleted a contact message.",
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
app.patch(
    "/api/admin/contacts/:id/read",
    verifyAdmin,
    requirePermission("updateContacts"),
    async (req, res) => {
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
        // Record Contact Status Update Activity
await logAdminActivity(
    req.admin,
    "CONTACT_UPDATED",
    `${isRead ? "Marked as read" : "Marked as unread"} a contact message.`,
    updatedContact._id
);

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
// Get Current Admin Details
app.get("/api/admin/me", verifyAdmin, (req, res) => {
    res.status(200).json({
        status: "success",
        admin: {
            username: req.admin.username,
            role: req.admin.role,
            permissions: {
                viewContacts: req.admin.permissions?.viewContacts === true,
                updateContacts: req.admin.permissions?.updateContacts === true,
                deleteContacts: req.admin.permissions?.deleteContacts === true
            }
        }
    });
});
// Admin Logout API
app.post("/api/admin/logout", verifyAdmin, async (req, res) => {

    try {

        await logAdminActivity(
            req.admin,
            "ADMIN_LOGOUT",
            `Admin ${req.admin.username} logged out.`,
            req.admin._id
        );

        res.status(200).json({
            status: "success",
            message: "Admin logout recorded."
        });

    } catch (error) {

        console.error("Logout Error:", error);

        res.status(500).json({
            status: "error",
            message: "Unable to record logout."
        });

    }
});
// Get All Admin Accounts (Super Admin Only)
app.get(
    "/api/admin/manage",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {
        try {
            const admins = await Admin.find()
              .select("username role isActive permissions createdAt")
                .sort({ createdAt: -1 });

            res.status(200).json({
                status: "success",
                total: admins.length,
                admins
            });

        } catch (error) {
            console.error("Fetch admins error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to fetch Admin accounts."
            });
        }
    }
);
// Get Admin Activity Logs (Super Admin Only)
app.get(
    "/api/admin/activity-logs",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {
        try {
            const logs = await ActivityLog.find({ isArchived: { $ne: true } })
                .sort({ createdAt: -1 })
                .limit(100);

          res.status(200).json({
    status: "success",
    count: logs.length,
    logs: logs.map(log => ({
        ...log.toObject(),
        adminRole: log.adminRole || "admin"
    }))
});
        } catch (error) {
            console.error("Activity Logs Error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to fetch activity logs."
            });
        }
    }
);
// Get Archived Activity Logs (Super Admin Only)
app.get(
    "/api/admin/archived-activity-logs",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {
        try {
            const logs = await ActivityLog.find({
                isArchived: true
            })
                .sort({ archivedAt: -1 })
                .limit(100);

            res.status(200).json({
                status: "success",
                count: logs.length,
                logs
            });

        } catch (error) {
            console.error("Archived Activity Logs Error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to fetch archived activity logs."
            });
        }
    }
);
// Restore All Archived Activity Logs (Super Admin Only)
app.patch(
    "/api/admin/archived-activity-logs/restore-all",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {
        try {
            const result = await ActivityLog.updateMany(
                { isArchived: true },
                {
                    $set: {
                        isArchived: false,
                        archivedAt: null
                    }
                }
            );

            res.status(200).json({
                status: "success",
                message: "Archived activity logs restored successfully.",
                restoredCount: result.modifiedCount
            });

        } catch (error) {
            console.error("Restore Activity Logs Error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to restore archived activity logs."
            });
        }
    }
);
// Restore Individual Archived Activity Log (Super Admin Only)
app.patch(
    "/api/admin/archived-activity-logs/:id/restore",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    status: "error",
                    message: "Invalid activity log ID."
                });
            }

            const log = await ActivityLog.findOneAndUpdate(
                { _id: id, isArchived: true },
                {
                    $set: {
                        isArchived: false,
                        archivedAt: null
                    }
                },
                { new: true }
            );

            if (!log) {
                return res.status(404).json({
                    status: "error",
                    message: "Archived activity log not found."
                });
            }

            res.status(200).json({
                status: "success",
                message: "Activity log restored successfully.",
                log
            });

        } catch (error) {
            console.error("Restore Individual Log Error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to restore activity log."
            });
        }
    }
);
// Clear Admin Activity Logs (Super Admin Only)
app.delete(
    "/api/admin/activity-logs",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {

        try {

           const result = await ActivityLog.updateMany(
    { isArchived: false },
    {
        $set: {
            isArchived: true,
            archivedAt: new Date()
        }
    }
);

            res.status(200).json({
                status: "success",
                message: "Activity logs cleared successfully.",
                archivedCount: result.modifiedCount
            });

        } catch (error) {

            console.error("Clear Activity Logs Error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to clear activity logs."
            });

        }

    }
);
// Update Regular Admin Permissions (Super Admin Only)
app.patch(
    "/api/admin/manage/:id/permissions",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {
        try {
           const {
    viewContacts,
    updateContacts,
    deleteContacts,
    viewHackathon,
    viewCareers,
    manageCareers,
    updateCareerApplications,
    deleteCareerApplications
} = req.body;

            if (
                typeof viewContacts !== "boolean" ||
                typeof updateContacts !== "boolean" ||
                typeof deleteContacts !== "boolean" ||
                typeof viewHackathon !== "boolean" ||
                typeof viewCareers !== "boolean" ||
                typeof manageCareers !== "boolean" ||
                typeof updateCareerApplications !== "boolean" ||
                typeof deleteCareerApplications !== "boolean"
            ) {
                return res.status(400).json({
                    status: "error",
                    message: "All permissions must be true or false."
                });
            }

            const admin = await Admin.findById(req.params.id);

            if (!admin) {
                return res.status(404).json({
                    status: "error",
                    message: "Admin account not found."
                });
            }

            if (admin.role === "superadmin") {
                return res.status(403).json({
                    status: "error",
                    message: "Cannot modify Super Admin permissions."
                });
            }

         admin.permissions = {
    viewContacts,
    updateContacts,
    deleteContacts,
    viewHackathon,
    viewCareers,
    manageCareers,
    updateCareerApplications,
    deleteCareerApplications
};

            await admin.save();
            // Record Permission Update Activity
await logAdminActivity(
    req.admin,
    "PERMISSIONS_UPDATED",
    `Updated permissions for Admin: ${admin.username}`,
    admin._id
);

            res.status(200).json({
                status: "success",
                message: "Admin permissions updated successfully!",
                permissions: admin.permissions
            });

        } catch (error) {
            console.error("Update permissions error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to update Admin permissions."
            });
        }
    }
);
// Update Admin Active Status (Super Admin Only)
app.patch(
    "/api/admin/manage/:id/status",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {
        try {
            const { isActive } = req.body;

            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    status: "error",
                    message: "isActive must be true or false."
                });
            }

            const admin = await Admin.findById(req.params.id);

            if (!admin) {
                return res.status(404).json({
                    status: "error",
                    message: "Admin account not found."
                });
            }

            // Prevent changing Super Admin status
            if (admin.role === "superadmin") {
                return res.status(403).json({
                    status: "error",
                    message: "Super Admin account cannot be deactivated here."
                });
            }

            admin.isActive = isActive;
            await admin.save();
            // Record Admin Status Activity
await logAdminActivity(
    req.admin,
    admin.isActive ? "ADMIN_ACTIVATED" : "ADMIN_DEACTIVATED",
    `${admin.isActive ? "Activated" : "Deactivated"} Admin account: ${admin.username}`,
    admin._id
);

            res.status(200).json({
                status: "success",
                message: `Admin account ${isActive ? "activated" : "deactivated"} successfully.`,
                admin: {
                    id: admin._id,
                    username: admin.username,
                    role: admin.role,
                    isActive: admin.isActive
                }
            });

        } catch (error) {
            console.error("Update Admin status error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to update Admin status."
            });
        }
    }
);
// Create Regular Admin Account (Super Admin Only)
app.post(
    "/api/admin/create",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {
        try {
            const username = req.body.username?.trim();
            const password = req.body.password;

            // Validate input
            if (
                !username ||
                !password ||
                username.length < 3 ||
                username.length > 50 ||
                Buffer.byteLength(password, "utf8") > 72 ||
                password.length < 8
            ) {
                return res.status(400).json({
                    status: "error",
                    message: "Invalid username or password. Password must be at least 8 characters."
                });
            }

            // Check whether username already exists
            const existingAdmin = await Admin.findOne({ username });

            if (existingAdmin) {
                return res.status(409).json({
                    status: "error",
                    message: "This username is already registered."
                });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 12);

            // Create regular admin only
            const newAdmin = await Admin.create({
                username,
                password: hashedPassword,
                role: "admin",
                isActive: true
            });
            // Record Admin Creation Activity
await logAdminActivity(
    req.admin,
    "ADMIN_CREATED",
    `Created Admin account: ${newAdmin.username}`,
    newAdmin._id
);

            res.status(201).json({
                status: "success",
                message: "Regular Admin account created successfully!",
                admin: {
                    id: newAdmin._id,
                    username: newAdmin.username,
                    role: newAdmin.role,
                    isActive: newAdmin.isActive
                }
            });

        } catch (error) {
            console.error("Create Admin Error:", error.message);

            if (error.code === 11000) {
                return res.status(409).json({
                    status: "error",
                    message: "This username already exists."
                });
            }

            res.status(500).json({
                status: "error",
                message: "Unable to create Admin account."
            });
        }
    }
);
// ==========================================
// G7MASS USER MANAGEMENT APIs
// SUPER ADMIN ONLY
// ==========================================

// GET ALL REGISTERED USERS
app.get(
    "/api/admin/users",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {

        try {

            const page = Math.max(
                1,
                parseInt(req.query.page, 10) || 1
            );

            const limit = Math.min(
                50,
                Math.max(1, parseInt(req.query.limit, 10) || 10)
            );

            const search = (req.query.search || "").trim();

            const filter = {};

            if (search) {

                const safeSearch = search.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    "\\$&"
                );

                filter.$or = [
                    { name: { $regex: safeSearch, $options: "i" } },
                    { email: { $regex: safeSearch, $options: "i" } }
                ];

            }

            const [
                users,
                total,
                totalUsers,
                activeUsers,
                inactiveUsers,
                verifiedUsers
            ] = await Promise.all([

                User.find(filter)
                    .select("name email isEmailVerified isActive createdAt")
                    .sort({ createdAt: -1 })
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .lean(),

                User.countDocuments(filter),

                User.countDocuments({}),

                User.countDocuments({ isActive: true }),

                User.countDocuments({ isActive: false }),

                User.countDocuments({ isEmailVerified: true })

            ]);

            res.status(200).json({

                status: "success",

                users,

                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)
                },

                stats: {
                    total: totalUsers,
                    active: activeUsers,
                    inactive: inactiveUsers,
                    verified: verifiedUsers
                }

            });

        } catch (error) {

            console.error("Fetch Users Error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to fetch registered users."
            });

        }

    }
);

// ACTIVATE / DEACTIVATE USER
app.patch(
    "/api/admin/users/:id/status",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {

        try {

            const { id } = req.params;
            const { isActive } = req.body;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    status: "error",
                    message: "Invalid user ID."
                });
            }

            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    status: "error",
                    message: "isActive must be true or false."
                });
            }

            const user = await User.findByIdAndUpdate(
                id,
                { isActive },
                {
                    new: true,
                    runValidators: true
                }
            ).select("name email isActive");

            if (!user) {
                return res.status(404).json({
                    status: "error",
                    message: "User not found."
                });
            }

            await logAdminActivity(
                req.admin,
                isActive ? "USER_ACTIVATED" : "USER_DEACTIVATED",
                `${isActive ? "Activated" : "Deactivated"} user account: ${user.email}`,
                user._id
            );

            res.status(200).json({
                status: "success",
                message: `User account ${isActive ? "activated" : "deactivated"} successfully.`,
                user
            });

        } catch (error) {

            console.error("Update User Status Error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to update user status."
            });

        }

    }
);


// DELETE USER ACCOUNT
app.delete(
    "/api/admin/users/:id",
    verifyAdmin,
    requireSuperAdmin,
    async (req, res) => {

        try {

            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    status: "error",
                    message: "Invalid user ID."
                });
            }

            const user = await User.findById(id)
                .select("name email");

            if (!user) {
                return res.status(404).json({
                    status: "error",
                    message: "User not found."
                });
            }

            await User.findByIdAndDelete(id);

            await logAdminActivity(
                req.admin,
                "USER_DELETED",
                `Deleted user account: ${user.email}`,
                user._id
            );

            res.status(200).json({
                status: "success",
                message: "User account deleted successfully."
            });

        } catch (error) {

            console.error("Delete User Error:", error.message);

            res.status(500).json({
                status: "error",
                message: "Unable to delete user account."
            });

        }

    }
);
// Global Error Handling Middleware
app.use((err, req, res, next) => {

    console.error("Global Server Error:", err.message);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).json({
        status: "error",
        message: "Something went wrong. Please try again later."
    });

});

// Start the server
app.listen(PORT, () => {
    console.log(`G7MASS Backend running at http://localhost:${PORT}`);
});