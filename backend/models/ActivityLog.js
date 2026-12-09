const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema({
   adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    default: null
},

  adminUsername: {
    type: String,
    required: true
},

adminRole: {
    type: String,
    enum: ["superadmin", "admin"],
    default: "admin"
},
    isArchived: {
    type: Boolean,
    default: false
},

archivedAt: {
    type: Date,
    default: null
},

    action: {
        type: String,
       enum: [
    "CONTACT_VIEWED",
    "CONTACT_UPDATED",
    "CONTACT_DELETED",
    "ADMIN_CREATED",
    "ADMIN_ACTIVATED",
    "ADMIN_DEACTIVATED",
    "PERMISSIONS_UPDATED",
    "ADMIN_LOGIN_SUCCESS",
    "ADMIN_LOGIN_FAILED",
    "ADMIN_LOGOUT"
],
        required: true
    },

    description: {
        type: String,
        required: true
    },

    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("ActivityLog", activityLogSchema);