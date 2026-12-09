const mongoose = require("mongoose");

const careerApplicationSchema = new mongoose.Schema(
    {
        applicationType: {
            type: String,
            enum: ["Student", "Internship", "Career"],
            required: true
        },

        opportunity: {
            type: String,
            required: true,
            trim: true
        },

        fullName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            trim: true
        },

        college: {
            type: String,
            trim: true
        },

        course: {
            type: String,
            trim: true
        },

        qualification: {
            type: String,
            trim: true
        },

        currentYear: {
            type: String,
            trim: true
        },

        experience: {
            type: String,
            trim: true
        },

        skills: {
            type: [String],
            default: []
        },

        linkedin: {
            type: String,
            trim: true
        },

        github: {
            type: String,
            trim: true
        },

        portfolio: {
            type: String,
            trim: true
        },

        resume: {
            filename: String,
            originalName: String,
            path: String,
            mimetype: String,
            size: Number
        },

        status: {
            type: String,
            enum: [
                "Pending",
                "Reviewing",
                "Shortlisted",
                "Selected",
                "Rejected"
            ],
            default: "Pending"
        },

        adminNote: {
            type: String,
            maxlength: 2000
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate applications for the same opportunity
careerApplicationSchema.index(
    {
        email: 1,
        applicationType: 1,
        opportunity: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    "CareerApplication",
    careerApplicationSchema
);