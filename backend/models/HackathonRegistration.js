const mongoose = require("mongoose");

const hackathonRegistrationSchema = new mongoose.Schema({

    fullName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    phone: {
        type: String,
        required: true,
        trim: true
    },

    college: {
        type: String,
        required: true,
        trim: true
    },

    academicYear: {
        type: String,
        required: true
    },

    participationType: {
        type: String,
        enum: ["Solo", "Team"],
        required: true
    },

    teamName: {
        type: String,
        trim: true,
        default: ""
    },

    teamMembers: {
        type: String,
        default: ""
    },

    track: {
        type: String,
        required: true
    },

    projectIdea: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["Registered", "Under Review", "Finalist", "Winner", "Rejected"],
        default: "Registered"
    },

    finalistRank: {
        type: Number,
        default: null
    }

}, {
    timestamps: true
});

module.exports = mongoose.model(
    "HackathonRegistration",
    hackathonRegistrationSchema
);