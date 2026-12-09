const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    // USER NAME
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    // USER EMAIL
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    // HASHED PASSWORD
    password: {
        type: String,
        required: true,
        select: false
    },

    // EMAIL VERIFICATION
    isEmailVerified: {
        type: Boolean,
        default: false
    },

    // ACCOUNT STATUS
    isActive: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("User", userSchema);