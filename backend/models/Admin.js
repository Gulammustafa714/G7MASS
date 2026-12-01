const mongoose = require("mongoose");

// Define Admin Schema
const adminSchema = new mongoose.Schema({

    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    }

}, {
    timestamps: true
});

// Create Admin Model
const Admin = mongoose.model("Admin", adminSchema);

module.exports = Admin;