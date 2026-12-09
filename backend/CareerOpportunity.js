const mongoose = require("mongoose");

const careerOpportunitySchema = new mongoose.Schema(
    {
        applicationType: {
            type: String,
            enum: ["Student", "Internship", "Career"],
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000
        },

        requirements: {
            type: [String],
            default: []
        },

        eligibility: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        location: {
            type: String,
            trim: true,
            default: "Remote"
        },

        workMode: {
            type: String,
            enum: ["Remote", "On-site", "Hybrid"],
            default: "Remote"
        },

        duration: {
            type: String,
            trim: true,
            default: ""
        },

        deadline: {
            type: Date,
            default: null
        },

        status: {
            type: String,
            enum: ["Draft", "Published", "Closed"],
            default: "Draft"
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Database indexes
careerOpportunitySchema.index({
    applicationType: 1,
    status: 1
});

careerOpportunitySchema.index({
    createdAt: -1
});

module.exports = mongoose.model(
    "CareerOpportunity",
    careerOpportunitySchema
);