const mongoose = require("mongoose");

const passwordResetOTPSchema = new mongoose.Schema({

    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        unique: true
    },

    otpHash: {
        type: String,
        required: true
    },

    expiresAt: {
        type: Date,
        required: true
    },

    attempts: {
        type: Number,
        default: 0
    }

}, {
    timestamps: true
});

// Automatically delete expired OTP records
passwordResetOTPSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

module.exports = mongoose.model(
    "PasswordResetOTP",
    passwordResetOTPSchema
);