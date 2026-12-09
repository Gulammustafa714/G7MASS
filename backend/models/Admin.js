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
    },
    isActive: {
    type: Boolean,
    default: true
},
 role: {
    type: String,
    enum: ["superadmin", "admin"],
    default: "admin"
},

permissions: {
    viewContacts: {
        type: Boolean,
        default: false
    },
    updateContacts: {
        type: Boolean,
        default: false
    },
    deleteContacts: {
        type: Boolean,
        default: false
    },
    viewHackathon: {
        type: Boolean,
        default: false
    },
    viewCareers: {
    type: Boolean,
    default: false
},
manageCareers: {
    type: Boolean,
    default: false
},
updateCareerApplications: {
    type: Boolean,
    default: false
},
deleteCareerApplications: {
    type: Boolean,
    default: false
}
}

},
{
    timestamps: true
});

// Create Admin Model
const Admin = mongoose.model("Admin", adminSchema);

module.exports = Admin;