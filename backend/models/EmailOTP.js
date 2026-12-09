const mongoose = require("mongoose");

const emailOTPSchema = new mongoose.Schema({

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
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
    },

    isVerified: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

// Automatically delete expired OTP records
emailOTPSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const EmailOTP = mongoose.model("EmailOTP", emailOTPSchema);

module.exports = EmailOTP;