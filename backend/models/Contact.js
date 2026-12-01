const mongoose = require("mongoose");

// Define Contact Schema
const contactSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        trim: true
    },

    subject: {
        type: String,
        required: true,
        trim: true
    },

    message: {
        type: String,
        required: true,
        trim: true
    },
    isRead: {
    type: Boolean,
    default: false
}

}, {
    timestamps: true
});

// Create Contact Model
const Contact = mongoose.model("Contact", contactSchema);

module.exports = Contact;