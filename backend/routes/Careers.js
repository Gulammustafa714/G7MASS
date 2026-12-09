const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const CareerApplication = require("../models/CareerApplication");
const CareerOpportunity = require("../models/CareerOpportunity");
const {
    verifyAdmin,
    requirePermission
} = require("../middleware/auth");

// ===============================
// RESUME UPLOAD CONFIGURATION
// ===============================

const uploadDir = path.join(__dirname, "../private_uploads/resumes");

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const filename = crypto.randomUUID() + ".pdf";
        cb(null, filename);
    }
});

const upload = multer({
    storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const isPDF =
            file.mimetype === "application/pdf" &&
            path.extname(file.originalname).toLowerCase() === ".pdf";

        if (!isPDF) {
            return cb(new Error("Only PDF resumes are allowed."));
        }

        cb(null, true);
    }
});

// ===============================
// HELPER FUNCTIONS
// ===============================

function deleteUploadedFile(file) {
    if (file && file.path && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
    }
}

function parseSkills(value) {
    if (Array.isArray(value)) {
        return value.map(skill => String(skill).trim()).filter(Boolean);
    }

    if (typeof value === "string") {
        return value.split(",").map(skill => skill.trim()).filter(Boolean);
    }

    return [];
}
// =====================================
// GET PUBLISHED CAREER OPPORTUNITIES
// =====================================

router.get("/opportunities", async (req, res) => {

    try {

        const opportunities = await CareerOpportunity.find({
            status: "Published",
            $or: [
                { deadline: null },
                { deadline: { $gte: new Date() } }
            ]
        })
        .select(
            "applicationType title description requirements eligibility location workMode duration deadline createdAt"
        )
        .sort({ createdAt: -1 })
        .lean();

        res.status(200).json({
            success: true,
            count: opportunities.length,
            opportunities
        });

    } catch (error) {

        console.error("Career Opportunities Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load career opportunities."
        });

    }

});
// =====================================
// ADMIN: CREATE CAREER OPPORTUNITY
// =====================================

router.post(
    "/admin/opportunities",
    verifyAdmin,
    requirePermission("manageCareers"),
    async (req, res) => {

        try {

            const {
                applicationType,
                title,
                description,
                requirements,
                eligibility,
                location,
                workMode,
                duration,
                deadline,
                status
            } = req.body;

            if (
                !["Student", "Internship", "Career"].includes(applicationType) ||
                !title?.trim() ||
                !description?.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide valid opportunity details."
                });
            }

            if (
                status &&
                !["Draft", "Published", "Closed"].includes(status)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid opportunity status."
                });
            }

            const opportunity = await CareerOpportunity.create({
                applicationType,
                title: title.trim(),
                description: description.trim(),
                requirements: Array.isArray(requirements)
                    ? requirements
                    : [],
                eligibility: eligibility || "",
                location: location || "Remote",
                workMode: workMode || "Remote",
                duration: duration || "",
                deadline: deadline || null,
                status: status || "Draft",
                createdBy: req.admin._id
            });

            res.status(201).json({
                success: true,
                message: "Career opportunity created successfully.",
                opportunity
            });

        } catch (error) {

            console.error("Create Opportunity Error:", error);

            res.status(500).json({
                success: false,
                message: "Unable to create career opportunity."
            });

        }

    }
);
// =====================================
// ADMIN: UPDATE CAREER OPPORTUNITY
// =====================================

router.patch(
    "/admin/opportunities/:id",
    verifyAdmin,
    requirePermission("manageCareers"),
    async (req, res) => {

        try {

            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid opportunity ID."
                });
            }

            const allowedFields = [
                "applicationType",
                "title",
                "description",
                "requirements",
                "eligibility",
                "location",
                "workMode",
                "duration",
                "deadline",
                "status"
            ];

            const updates = {};

            for (const field of allowedFields) {
                if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                    updates[field] = req.body[field];
                }
            }

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "No valid update fields provided."
                });
            }

            if (
                updates.applicationType &&
                !["Student", "Internship", "Career"].includes(updates.applicationType)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid application category."
                });
            }

            if (
                updates.title !== undefined &&
                (typeof updates.title !== "string" ||
                 !updates.title.trim() ||
                 updates.title.length > 150)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid title."
                });
            }

            if (updates.title !== undefined) {
                updates.title = updates.title.trim();
            }

            if (
                updates.description !== undefined &&
                (typeof updates.description !== "string" ||
                 !updates.description.trim() ||
                 updates.description.length > 3000)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid description."
                });
            }

            if (updates.description !== undefined) {
                updates.description = updates.description.trim();
            }

            if (
                updates.status &&
                !["Draft", "Published", "Closed"].includes(updates.status)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid opportunity status."
                });
            }

            if (
                updates.workMode &&
                !["Remote", "On-site", "Hybrid"].includes(updates.workMode)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid work mode."
                });
            }

            if (
                updates.requirements !== undefined &&
                (!Array.isArray(updates.requirements) ||
                 !updates.requirements.every(
                     item => typeof item === "string"
                 ))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Requirements must be a list of text values."
                });
            }

            if (updates.deadline !== undefined) {
                if (updates.deadline === "" || updates.deadline === null) {
                    updates.deadline = null;
                } else {
                    const parsedDate = new Date(updates.deadline);

                    if (Number.isNaN(parsedDate.getTime())) {
                        return res.status(400).json({
                            success: false,
                            message: "Invalid deadline."
                        });
                    }

                    updates.deadline = parsedDate;
                }
            }

            const opportunity = await CareerOpportunity.findByIdAndUpdate(
                id,
                { $set: updates },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!opportunity) {
                return res.status(404).json({
                    success: false,
                    message: "Opportunity not found."
                });
            }

            res.status(200).json({
                success: true,
                message: "Opportunity updated successfully.",
                opportunity
            });

        } catch (error) {

            console.error("Update Opportunity Error:", error);

            res.status(500).json({
                success: false,
                message: "Unable to update opportunity."
            });

        }

    }
);
// =====================================
// ADMIN: GET ALL CAREER OPPORTUNITIES
// =====================================

router.get(
    "/admin/opportunities",
    verifyAdmin,
    requirePermission("manageCareers"),
    async (req, res) => {

        try {

            const {
                type = "",
                status = "",
                search = ""
            } = req.query;

            const filter = {};

            if (["Student", "Internship", "Career"].includes(type)) {
                filter.applicationType = type;
            }

            if (["Draft", "Published", "Closed"].includes(status)) {
                filter.status = status;
            }

            if (search.trim()) {
                filter.$or = [
                    { title: { $regex: search.trim(), $options: "i" } },
                    { description: { $regex: search.trim(), $options: "i" } }
                ];
            }

            const opportunities = await CareerOpportunity.find(filter)
                .sort({ createdAt: -1 })
                .lean();

            res.status(200).json({
                success: true,
                count: opportunities.length,
                opportunities
            });

        } catch (error) {

            console.error("Admin Opportunities Error:", error);

            res.status(500).json({
                success: false,
                message: "Unable to load opportunities."
            });

        }

    }
);
// =====================================
// ADMIN: DELETE CAREER OPPORTUNITY
// =====================================

router.delete(
    "/admin/opportunities/:id",
    verifyAdmin,
    requirePermission("manageCareers"),
    async (req, res) => {

        try {

            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid opportunity ID."
                });
            }

            const opportunity = await CareerOpportunity.findByIdAndDelete(id);

            if (!opportunity) {
                return res.status(404).json({
                    success: false,
                    message: "Opportunity not found."
                });
            }

            res.status(200).json({
                success: true,
                message: "Career opportunity deleted successfully."
            });

        } catch (error) {

            console.error("Delete Opportunity Error:", error);

            res.status(500).json({
                success: false,
                message: "Unable to delete career opportunity."
            });

        }

    }
);
// ===============================
// SUBMIT APPLICATION
// ===============================

router.post("/apply", upload.single("resume"), async (req, res) => {
    console.log("CAREERS APPLY ROUTE HIT");
    try {
        const {
            applicationType,
            opportunity,
            fullName,
            email,
            phone,
            college,
            course,
            qualification,
            currentYear,
            experience,
            linkedin,
            github,
            portfolio
        } = req.body;

        const normalizedEmail = String(email || "").trim().toLowerCase();
          console.log("APPLICATION FORM DATA:", {
    applicationType,
    opportunity,
    fullName,
    email: normalizedEmail
});
        if (
            !["Student", "Internship", "Career"].includes(applicationType) ||
            !opportunity ||
            !fullName ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
        ) {
            deleteUploadedFile(req.file);

            return res.status(400).json({
                success: false,
                message: "Please provide valid application details."
            });
        }
        // Verify opportunity is published and accepting applications
   console.log("VALIDATION PASSED - CHECKING OPPORTUNITY");
const normalizedOpportunity = String(opportunity).trim();

const activeOpportunity = await CareerOpportunity.findOne({
    applicationType,
    title: normalizedOpportunity,
    status: "Published",
    $or: [
        { deadline: null },
        { deadline: { $gte: new Date() } }
    ]
});

if (!activeOpportunity) {

    deleteUploadedFile(req.file);

    return res.status(400).json({
        success: false,
        message: "This opportunity is not available for applications."
    });

}

        if (
            (applicationType === "Internship" ||
             applicationType === "Career") &&
            !req.file
        ) {
            return res.status(400).json({
                success: false,
                message: "Please upload your PDF resume."
            });
        }

        // Verify actual PDF file signature
        if (req.file) {
            const buffer = Buffer.alloc(5);

            const fd = fs.openSync(req.file.path, "r");
            fs.readSync(fd, buffer, 0, 5, 0);
            fs.closeSync(fd);

            if (buffer.toString() !== "%PDF-") {
                deleteUploadedFile(req.file);

                return res.status(400).json({
                    success: false,
                    message: "Invalid PDF file."
                });
            }
        }

        const skills = parseSkills(req.body.skills);
        console.log("BEFORE APPLICATION CREATE");
        console.log("MONGODB READY STATE:", mongoose.connection.readyState);
        const application = await CareerApplication.create({
            applicationType,
            opportunity: String(opportunity).trim(),
            fullName: String(fullName).trim(),
            email: normalizedEmail,
            phone,
            college,
            course,
            qualification,
            currentYear,
            experience,
            skills,
            linkedin,
            github,
            portfolio,

            resume: req.file
                ? {
                    filename: req.file.filename,
                    originalName: req.file.originalname,
                    path: req.file.path,
                    mimetype: req.file.mimetype,
                    size: req.file.size
                }
                : undefined
        });
        console.log("APPLICATION SAVED:", application._id);
     // SEND APPLICATION CONFIRMATION EMAIL
try {
    const transporter = req.app.locals.transporter;

    await transporter.sendMail({
        from: `"G7MASS Careers" <${process.env.GMAIL_USER}>`,
        to: normalizedEmail,
        subject: "G7MASS - Application Submitted Successfully",

        text: `
Hello ${fullName},

Your application has been submitted successfully!

Application Details:

Application ID: ${application._id}
Applicant Name: ${fullName}
Opportunity: ${opportunity}
Application Type: ${applicationType}

You can track your application on the G7MASS Careers website.

Thank you for applying to G7MASS!

G7MASS Careers Team
Think Beyond. Build the Future.
        `,

        html: `
            <h2>Application Submitted Successfully!</h2>
            <p>Hello ${fullName},</p>
            <p>Thank you for applying to G7MASS.</p>

            <h3>Application Details</h3>

            <p><strong>Application ID:</strong> ${application._id}</p>
            <p><strong>Name:</strong> ${fullName}</p>
            <p><strong>Opportunity:</strong> ${opportunity}</p>
            <p><strong>Application Type:</strong> ${applicationType}</p>

            <p>Please save your Application ID for future tracking.</p>

            <p>Regards,<br>G7MASS Careers Team</p>
        `
    });

    console.log("Application confirmation email sent:", normalizedEmail);

} catch (emailError) {
    console.error("Application confirmation email failed:", emailError.message);
    // =====================================
// ADMIN APPLICATION NOTIFICATION EMAIL
// =====================================

try {
    const transporter = req.app.locals.transporter;

    await transporter.sendMail({
        from: `"G7MASS Careers" <${process.env.GMAIL_USER}>`,
        to: "g7mass.official@gmail.com",

        subject: "New Career Application Received - G7MASS",

        text: `
A new application has been received!

Application Details:

Application ID: ${application._id}
Applicant Name: ${fullName}
Applicant Email: ${normalizedEmail}
Phone: ${phone || "Not provided"}
Opportunity: ${opportunity}
Application Type: ${applicationType}
College: ${college || "Not provided"}
Course: ${course || "Not provided"}

Please login to the G7MASS Admin Dashboard to review this application.

G7MASS Careers System
        `
    });

    console.log("ADMIN APPLICATION NOTIFICATION SENT");

} catch (adminEmailError) {
    console.error(
        "ADMIN NOTIFICATION EMAIL FAILED:",
        adminEmailError.message
    );
}
}
        res.status(201).json({
            success: true,
            message: "Your application has been submitted successfully.",
            applicationId: application._id
        });

       } catch (error) {
        deleteUploadedFile(req.file);

        if (error.code === 11000) {
            console.log("DUPLICATE APPLICATION:", error.keyValue);

            try {
                const duplicateEmail = String(req.body.email || "").trim().toLowerCase();
                const duplicateType = req.body.applicationType;
                const duplicateOpportunity = String(req.body.opportunity || "").trim();

                const existingApplication = await CareerApplication.findOne({
                    email: duplicateEmail,
                    applicationType: duplicateType,
                    opportunity: duplicateOpportunity
                });

                if (!existingApplication) {
                    return res.status(409).json({
                        success: false,
                        message: "Application already exists."
                    });
                }

                const transporter = req.app.locals.transporter;

                if (!transporter) {
                    throw new Error("Email transporter is unavailable.");
                }

                await transporter.sendMail({
                    from: `"G7MASS Careers" <${process.env.GMAIL_USER}>`,
                    to: duplicateEmail,
                    subject: "G7MASS - Your Application Details",
                    text: `Hello ${existingApplication.fullName},

Your application is already registered successfully.

Application ID: ${existingApplication._id}
Opportunity: ${existingApplication.opportunity}
Application Type: ${existingApplication.applicationType}

Please save your Application ID for future tracking.

G7MASS Careers Team
Think Beyond. Build the Future.`
                });

                console.log("EXISTING APPLICATION EMAIL SENT:", duplicateEmail);

                return res.status(200).json({
                    success: true,
                    message: "Application already exists. Application details sent to your email.",
                    applicationId: existingApplication._id
                });

            } catch (emailError) {
                console.error("EXISTING APPLICATION EMAIL ERROR:", emailError);

                return res.status(500).json({
                    success: false,
                    message: "Application exists, but confirmation email could not be sent."
                });
            }
        }

        console.error("Career application error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit application."
        });
    }
});
// =====================================
// PUBLIC: TRACK APPLICATION
// =====================================
router.post("/track", async (req, res) => {
    try {
        const { applicationId, email } = req.body;

        const normalizedEmail = String(email || "")
            .trim()
            .toLowerCase();

        if (
            !mongoose.isValidObjectId(applicationId) ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid Application ID and email."
            });
        }
        const application = await CareerApplication.findOne({
            _id: applicationId,
            email: normalizedEmail
        })
        .select("opportunity applicationType status createdAt updatedAt")
        .lean();

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found. Please check your details."
            });
        }
        return res.json({
            success: true,
            application: {
                opportunity: application.opportunity,
                applicationType: application.applicationType,
                status: application.status,
                appliedAt: application.createdAt,
                lastUpdated: application.updatedAt
            }
        });
    } catch (error) {
        console.error("Application tracking error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to track application right now."
        });
    }
});
// ===============================
// ADMIN: GET ALL APPLICATIONS
// ===============================
router.get(
    "/admin/applications",
    verifyAdmin,
    requirePermission("viewCareers"),
    async (req, res) => {
        try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));

        const filter = {};

        if (req.query.type) {
            filter.applicationType = req.query.type;
        }

        if (req.query.status) {
            filter.status = req.query.status;
        }

        if (req.query.search) {
            const search = String(req.query.search).trim();

            filter.$or = [
                { fullName: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { opportunity: { $regex: search, $options: "i" } }
            ];
        }

        const [applications, total] = await Promise.all([
            CareerApplication.find(filter)
                .select("-resume.path")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            CareerApplication.countDocuments(filter)
        ]);

        res.json({
            success: true,
            applications,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error("Fetch applications error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch applications."
        });
    }

});

// ===============================
// ADMIN: UPDATE APPLICATION STATUS
// ===============================

router.patch(
    "/admin/applications/:id/status",
    verifyAdmin,
    requirePermission("updateCareerApplications"),
    async (req, res) => {
    try {
        const { status, adminNote } = req.body;

        const allowedStatuses = [
            "Pending",
            "Reviewing",
            "Shortlisted",
            "Selected",
            "Rejected"
        ];

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID."
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status."
            });
        }

        const application = await CareerApplication.findByIdAndUpdate(
            req.params.id,
            {
                status,
                ...(adminNote !== undefined ? { adminNote } : {})
            },
            { new: true, runValidators: true }
        ).select("-resume.path");

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        res.json({
            success: true,
            message: "Application status updated.",
            application
        });

    } catch (error) {
        console.error("Update application error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update application."
        });
    }
});

// ===============================
// ADMIN: DOWNLOAD RESUME
// ===============================

router.get(
    "/admin/applications/:id/resume",
    verifyAdmin,
    requirePermission("viewCareers"),
    async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID."
            });
        }

        const application = await CareerApplication.findById(req.params.id);

        if (!application || !application.resume?.path) {
            return res.status(404).json({
                success: false,
                message: "Resume not found."
            });
        }

        const filePath = path.resolve(application.resume.path);

        if (
            !filePath.startsWith(path.resolve(uploadDir) + path.sep) ||
            !fs.existsSync(filePath)
        ) {
            return res.status(404).json({
                success: false,
                message: "Resume file not found."
            });
        }

        res.download(filePath, application.resume.originalName || "resume.pdf");

    } catch (error) {
        console.error("Resume download error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to download resume."
        });
    }
});

// ===============================
// ADMIN: DELETE APPLICATION
// ===============================

router.delete(
    "/admin/applications/:id",
    verifyAdmin,
    requirePermission("deleteCareerApplications"),
    async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID."
            });
        }

        const application = await CareerApplication.findByIdAndDelete(
            req.params.id
        );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        if (application.resume?.path) {
            deleteUploadedFile({ path: application.resume.path });
        }

        res.json({
            success: true,
            message: "Application deleted successfully."
        });

    } catch (error) {
        console.error("Delete application error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete application."
        });
    }
});

module.exports = router;