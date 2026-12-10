// Get Admin Authentication Token
const token = sessionStorage.getItem("adminToken");
// Admin Role and Permissions
let adminRole = "admin";

let adminPermissions = {
    viewContacts: false,
    updateContacts: false,
    deleteContacts: false,
    viewHackathon: false,
    viewCareers: false,
    manageCareers: false,
    updateCareerApplications: false,
    deleteCareerApplications: false
};

// Check whether admin is logged in
if (!token) {
    window.location.href = "admin.html";
}

// Get Dashboard Elements
const totalContacts = document.getElementById("totalContacts");
const readContacts = document.getElementById("readContacts");
const unreadContacts = document.getElementById("unreadContacts");
// Additional Dashboard Statistics Elements
const totalUsers = document.getElementById("totalUsers");
const totalAdmins = document.getElementById("totalAdmins");
const totalActivities = document.getElementById("totalActivities");
// Pagination Elements
const previousPage = document.getElementById("previousPage");
const nextPage = document.getElementById("nextPage");
const pageInfo = document.getElementById("pageInfo");
// Refresh Messages Button
const refreshMessages = document.getElementById("refreshMessages");
const dashboardMessage = document.getElementById("dashboardMessage");

let currentPage = 1;
const messagesPerPage = 5;
// Store all contact messages for CSV export
let allContacts = [];
const contactsList = document.getElementById("contactsList");
const searchMessages = document.getElementById("searchMessages");
const messageFilter = document.getElementById("messageFilter");
// Search and Filter Contact Messages
function filterMessages() {
    const searchValue = searchMessages.value.toLowerCase();
    const filterValue = messageFilter.value;

    const contactCards = contactsList.querySelectorAll(".contact-card");

    contactCards.forEach(card => {
        const cardText = card.textContent.toLowerCase();
        const isRead = card.dataset.isRead === "true";

        const matchesSearch = cardText.includes(searchValue);

        const matchesFilter =
            filterValue === "all" ||
            (filterValue === "read" && isRead) ||
            (filterValue === "unread" && !isRead);

        card.dataset.matchesFilter =
            matchesSearch && matchesFilter ? "true" : "false";
    });

    renderPagination();
}
// Previous Page Button
previousPage.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        renderPagination();
    }
});

// Next Page Button
nextPage.addEventListener("click", () => {
    currentPage++;
    renderPagination();
});
// Display Contact Messages with Pagination
function renderPagination() {
    const contactCards = Array.from(
        contactsList.querySelectorAll(".contact-card")
    );

    // Get messages matching the current search and filter
    const matchingCards = contactCards.filter(
        card => card.dataset.matchesFilter === "true"
    );

    // Calculate total pages
    const totalPages = Math.max(
        1,
        Math.ceil(matchingCards.length / messagesPerPage)
    );

    // Keep current page within valid range
    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    // Hide all contact cards
    contactCards.forEach(card => {
        card.style.display = "none";
    });

    // Calculate messages to display on current page
    const startIndex = (currentPage - 1) * messagesPerPage;
    const endIndex = startIndex + messagesPerPage;

    matchingCards.slice(startIndex, endIndex).forEach(card => {
        card.style.display = "";
    });

    // Update pagination information
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

    // Enable or disable navigation buttons
    previousPage.disabled = currentPage === 1;
    nextPage.disabled = currentPage === totalPages;
}
// Search listener
searchMessages.addEventListener("input", () => {
    currentPage = 1;
    filterMessages();
});

// Filter listener
messageFilter.addEventListener("change", () => {
    currentPage = 1;
    filterMessages();
});
// Load Admin Role and Permissions
async function loadAdminDetails() {
    try {
        const response = await fetch(
            "https://g7mass-backend.onrender.com/api/admin/me",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.status === 401) {
            sessionStorage.removeItem("adminToken");
            window.location.href = "admin.html";
            return false;
        }

        if (!response.ok) {
            throw new Error("Unable to load admin details.");
        }

        const data = await response.json();

        adminRole = data.admin.role;

       adminPermissions = {
    viewContacts: data.admin.permissions?.viewContacts || false,
    updateContacts: data.admin.permissions?.updateContacts || false,
    deleteContacts: data.admin.permissions?.deleteContacts || false,
    viewHackathon: data.admin.permissions?.viewHackathon || false,
    viewCareers: data.admin.permissions?.viewCareers || false,
    manageCareers: data.admin.permissions?.manageCareers || false,
    updateCareerApplications: data.admin.permissions?.updateCareerApplications || false,
    deleteCareerApplications: data.admin.permissions?.deleteCareerApplications || false
};

        console.log("Admin Role:", adminRole);
        console.log("Admin Permissions:", adminPermissions);

        return true;

    } catch (error) {
        console.error("Admin details error:", error);
        return false;
    }
}
// Load Dashboard Statistics
async function loadDashboardStats() {

    try {

        const response = await fetch(
            "https://g7mass-backend.onrender.com/api/admin/dashboard-stats",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load dashboard statistics.");
        }

        const data = await response.json();

        // Update Statistics Cards
        totalUsers.textContent = data.stats.totalUsers;
        totalContacts.textContent = data.stats.totalContacts;
        readContacts.textContent = data.stats.readContacts;
        unreadContacts.textContent = data.stats.unreadContacts;
        totalAdmins.textContent = data.stats.totalAdmins;
        totalActivities.textContent = data.stats.totalActivities;

        console.log("Dashboard Statistics Loaded:", data.stats);

    } catch (error) {

        console.error("Dashboard Statistics Error:", error);

    }
}

// Load Admin Accounts
async function loadAdminAccounts() {

    const adminList = document.getElementById("adminList");

    if (!adminList) return;

    try {
        const response = await fetch(
            "https://g7mass-backend.onrender.com/api/admin/manage",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load Admin accounts.");
        }

        adminList.replaceChildren();

        data.admins.forEach(admin => {

            const card = document.createElement("div");

            card.style.padding = "15px";
            card.style.marginBottom = "12px";
            card.style.background = "#1e293b";
            card.style.borderRadius = "8px";

            const username = document.createElement("h4");
            username.textContent = admin.username;

            const role = document.createElement("p");
            role.textContent = `Role: ${admin.role}`;

           const status = document.createElement("p");

status.textContent = admin.isActive
    ? "Status: Active"
    : "Status: Inactive";

card.append(username, role, status);

// Do not allow changing Super Admin status
if (admin.role !== "superadmin") {

    const statusButton = document.createElement("button");

    statusButton.textContent = admin.isActive
        ? "Deactivate Admin"
        : "Activate Admin";

    statusButton.style.marginTop = "10px";
    statusButton.style.padding = "10px 15px";
    statusButton.style.cursor = "pointer";

    statusButton.addEventListener("click", async () => {

        try {
            const response = await fetch(
                `https://g7mass-backend.onrender.com/api/admin/manage/${admin._id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        isActive: !admin.isActive
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            loadAdminAccounts();

        } catch (error) {
            alert(error.message);
        }
    });

    card.appendChild(statusButton);
    const detailsButton = document.createElement("button");
detailsButton.type = "button";
detailsButton.textContent = "View Details";
detailsButton.className = "user-details-button";

detailsButton.addEventListener("click", () => {
    openUserDetails(user);
});

card.appendChild(detailsButton);
}
// Permission Management for Regular Admins
if (admin.role === "admin") {

    const permissions = admin.permissions || {};

    const permissionBox = document.createElement("div");

    permissionBox.style.marginTop = "15px";

    const permissionTitle = document.createElement("h4");
    permissionTitle.textContent = "Admin Permissions";

    permissionBox.appendChild(permissionTitle);

  const permissionOptions = [
    { key: "viewContacts", label: "View Contact Messages" },
    { key: "updateContacts", label: "Update Read/Unread Status" },
    { key: "deleteContacts", label: "Delete Contact Messages" },

    { key: "viewHackathon", label: "View Hackathon Registrations" },

    { key: "viewCareers", label: "View Career Applications & Resumes" },
    { key: "manageCareers", label: "Manage Career Opportunities" },
    { key: "updateCareerApplications", label: "Update Application Status" },
    { key: "deleteCareerApplications", label: "Delete Career Applications" }
];
    const checkboxes = {};

    permissionOptions.forEach(option => {

        const label = document.createElement("label");
        label.style.display = "block";
        label.style.margin = "10px 0";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = permissions[option.key] === true;

        checkboxes[option.key] = checkbox;

        label.append(checkbox, ` ${option.label}`);

        permissionBox.appendChild(label);
    });

    const saveButton = document.createElement("button");

    saveButton.textContent = "Save Permissions";
    saveButton.style.padding = "10px 15px";
    saveButton.style.cursor = "pointer";

    saveButton.addEventListener("click", async () => {

        try {

            const response = await fetch(
                `https://g7mass-backend.onrender.com/api/admin/manage/${admin._id}/permissions`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                body: JSON.stringify({
    viewContacts: checkboxes.viewContacts.checked,
    updateContacts: checkboxes.updateContacts.checked,
    deleteContacts: checkboxes.deleteContacts.checked,
    viewHackathon: checkboxes.viewHackathon.checked,

    viewCareers: checkboxes.viewCareers.checked,
    manageCareers: checkboxes.manageCareers.checked,
    updateCareerApplications: checkboxes.updateCareerApplications.checked,
    deleteCareerApplications: checkboxes.deleteCareerApplications.checked
})
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            alert("Admin permissions updated successfully!");

            loadAdminAccounts();

        } catch (error) {
            alert(error.message);
        }
    });

    permissionBox.appendChild(saveButton);

    card.appendChild(permissionBox);
}

            adminList.appendChild(card);
        });

    } catch (error) {
        console.error("Admin list error:", error);
        adminList.textContent = error.message;
    }
}

// =====================================
// G7MASS USER MANAGEMENT
// =====================================

let currentUsersPage = 1;
const usersPerPage = 10;
let usersSearchTimer;

async function loadUsers() {

    const usersList = document.getElementById("usersList");
    const usersMessage = document.getElementById("usersMessage");
    const searchInput = document.getElementById("searchUsers");

    if (!usersList || !usersMessage) return;

    usersMessage.textContent = "Loading registered users...";
    usersList.replaceChildren();

    try {

        const search = searchInput?.value.trim() || "";

        const params = new URLSearchParams({
            page: currentUsersPage,
            limit: usersPerPage,
            search
        });

        const response = await fetch(
            `https://g7mass-backend.onrender.com/api/admin/users?${params}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            sessionStorage.removeItem("adminToken");
            window.location.href = "admin.html";
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to load users.");
        }

        const users = data.users || [];
        const pagination = data.pagination || {};

        // Update total users count
const total = pagination.total ?? users.length;

document.getElementById("userManagementTotal").textContent =
    data.stats?.total ?? total;
        // Aggregate statistics will be connected with backend next.
        document.getElementById("activeUsers").textContent =
            data.stats?.active ?? "—";

        document.getElementById("inactiveUsers").textContent =
            data.stats?.inactive ?? "—";

        document.getElementById("verifiedUsers").textContent =
            data.stats?.verified ?? "—";

        if (users.length === 0) {
            usersMessage.textContent = "No registered users found.";
            updateUsersPagination(pagination);
            return;
        }

        usersMessage.textContent = `${total} registered users found.`;

        users.forEach(user => {

            const card = document.createElement("div");
            card.className = "hackathon-registration-card";

            const heading = document.createElement("h3");
            heading.textContent = user.name;

            const email = document.createElement("p");
            email.textContent = `Email: ${user.email}`;

            const verification = document.createElement("p");
            verification.textContent = user.isEmailVerified
                ? "Email: Verified"
                : "Email: Not Verified";

            const status = document.createElement("p");
            status.textContent = user.isActive
                ? "Account Status: Active"
                : "Account Status: Inactive";

            const date = document.createElement("p");
            date.textContent =
                `Registered: ${new Date(user.createdAt).toLocaleString()}`;

            const statusButton = document.createElement("button");

            statusButton.type = "button";
            statusButton.textContent = user.isActive
                ? "Deactivate User"
                : "Activate User";

            statusButton.addEventListener("click", async () => {

                const action = user.isActive ? "deactivate" : "activate";

                if (!confirm(`Are you sure you want to ${action} this user?`)) {
                    return;
                }

                try {

                    statusButton.disabled = true;

                    const updateResponse = await fetch(
                        `https://g7mass-backend.onrender.com/api/admin/users/${user._id}/status`,
                        {
                            method: "PATCH",
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                isActive: !user.isActive
                            })
                        }
                    );

                    const result = await updateResponse.json();

                    if (!updateResponse.ok) {
                        throw new Error(result.message || "Unable to update user.");
                    }

                    await loadUsers();
                    await loadDashboardStats();

                } catch (error) {

                    alert(error.message);
                    statusButton.disabled = false;

                }

            });
         const detailsButton = document.createElement("button");

detailsButton.type = "button";
detailsButton.textContent = "View Details";
detailsButton.className = "user-details-button";

detailsButton.addEventListener("click", () => {
    openUserDetails(user);
});
            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent = "Delete User";

            deleteButton.addEventListener("click", async () => {

                if (!confirm(
                    `Permanently delete the account of ${user.name}?`
                )) {
                    return;
                }

                try {

                    deleteButton.disabled = true;

                    const deleteResponse = await fetch(
                        `https://g7mass-backend.onrender.com/api/admin/users/${user._id}`,
                        {
                            method: "DELETE",
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    const result = await deleteResponse.json();

                    if (!deleteResponse.ok) {
                        throw new Error(result.message || "Unable to delete user.");
                    }

                    await loadUsers();
                    await loadDashboardStats();

                } catch (error) {

                    alert(error.message);
                    deleteButton.disabled = false;

                }

            });

          card.append(
    heading,
    email,
    verification,
    status,
    date,
    statusButton,
    detailsButton,
    deleteButton
);
            usersList.appendChild(card);

        });

        updateUsersPagination(pagination);

    } catch (error) {

        console.error("User Management Error:", error);
        usersMessage.textContent = error.message;

    }

}
// USER DETAILS MODAL

function openUserDetails(user) {
    const modal = document.getElementById("userDetailsModal");

    if (!modal) return;

    document.getElementById("userProfileAvatar").textContent =
        (user.name || "U").trim().charAt(0).toUpperCase();

    document.getElementById("detailUserName").textContent =
        user.name || "—";

    document.getElementById("detailUserEmail").textContent =
        user.email || "—";

    document.getElementById("detailUserId").textContent =
        user._id || "—";

    document.getElementById("detailUserDate").textContent =
        user.createdAt
            ? new Date(user.createdAt).toLocaleString()
            : "—";

    document.getElementById("detailUserVerification").textContent =
        user.isEmailVerified ? "Verified" : "Not Verified";

    document.getElementById("detailUserStatus").textContent =
        user.isActive ? "Active" : "Inactive";

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
}

function closeUserDetails() {
    const modal = document.getElementById("userDetailsModal");

    if (modal) {
        modal.hidden = true;
        modal.setAttribute("aria-hidden", "true");
    }
}

document.getElementById("closeUserDetails")
    ?.addEventListener("click", closeUserDetails);

document.getElementById("userDetailsModal")
    ?.addEventListener("click", function (event) {
        if (event.target.id === "userDetailsModal") {
            closeUserDetails();
        }
    });

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeUserDetails();
    }
});
// USER PAGINATION

function updateUsersPagination(pagination = {}) {

    const previousButton = document.getElementById("previousUsersPage");
    const nextButton = document.getElementById("nextUsersPage");
    const pageInfo = document.getElementById("usersPageInfo");

    const current = pagination.page || currentUsersPage;
    const totalPages = pagination.totalPages || 1;

    currentUsersPage = current;

    pageInfo.textContent = `Page ${current} of ${totalPages}`;

    previousButton.disabled = current <= 1;
    nextButton.disabled = current >= totalPages;

}

// USER SEARCH

document.getElementById("searchUsers")?.addEventListener("input", () => {

    clearTimeout(usersSearchTimer);

    usersSearchTimer = setTimeout(() => {
        currentUsersPage = 1;
        loadUsers();
    }, 400);

});

// REFRESH USERS

document.getElementById("refreshUsers")
    ?.addEventListener("click", () => {

        loadUsers();

    });

// PREVIOUS PAGE

document.getElementById("previousUsersPage")
    ?.addEventListener("click", () => {

        if (currentUsersPage > 1) {
            currentUsersPage--;
            loadUsers();
        }

    });

// NEXT PAGE

document.getElementById("nextUsersPage")
    ?.addEventListener("click", () => {

        currentUsersPage++;
        loadUsers();

    });
// INITIALIZE DASHBOARD
async function initializeDashboard() {

    const adminLoaded = await loadAdminDetails();

    if (!adminLoaded) return;

    const isSuperAdmin = adminRole === "superadmin";

    // Dashboard Statistics
    await loadDashboardStats();
    // User Management - Super Admin Only

const userManagementSection =
    document.getElementById("userManagementSection");

if (isSuperAdmin && userManagementSection) {

    userManagementSection.removeAttribute("hidden");

    userManagementSection.style.setProperty(
        "display",
        "block",
        "important"
    );

    await loadUsers();

} else if (userManagementSection) {

    userManagementSection.hidden = true;

}
    // Contact Messages
    if (isSuperAdmin || adminPermissions.viewContacts) {
        loadContacts();
    }

   // Admin Management
const adminManagementSection =
    document.getElementById("adminManagementSection");

if (isSuperAdmin && adminManagementSection) {

    adminManagementSection.removeAttribute("hidden");

    adminManagementSection.style.setProperty(
        "display",
        "block",
        "important"
    );

    loadAdminAccounts();
}

   // Activity Logs
const activityLogsSection =
    document.getElementById("activityLogsSection");

if (activityLogsSection) {
    activityLogsSection.hidden = !isSuperAdmin;
}

if (isSuperAdmin && typeof loadActivityLogs === "function") {
    loadActivityLogs();
}
    // Hackathon Management
    const hackathonSection =
        document.getElementById("hackathonManagementSection");

    const canViewHackathon =
        isSuperAdmin || adminPermissions.viewHackathon;

    if (hackathonSection) {
        hackathonSection.hidden = !canViewHackathon;
    }

    if (canViewHackathon) {
        loadHackathonStats();
        loadHackathonRegistrations();
    }
    // Careers Management

const careersSection = document.getElementById(
    "careersManagementSection"
);

const canViewCareers =
    isSuperAdmin || adminPermissions.viewCareers;

if (careersSection) {
    careersSection.hidden = !canViewCareers;
}

if (
    canViewCareers &&
    typeof loadCareerApplications === "function"
) {
    loadCareerApplications();
}
// Load opportunities for admins with management permission
const canManageCareers =
    isSuperAdmin || adminPermissions.manageCareers;

if (
    canManageCareers &&
    typeof loadCareerOpportunities === "function"
) {
    loadCareerOpportunities();
}
}
// Create New Admin Account
const createAdminForm = document.getElementById("createAdminForm");

if (createAdminForm) {

    createAdminForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const username =
            document.getElementById("newAdminUsername").value.trim();

        const password =
            document.getElementById("newAdminPassword").value;

        const message =
            document.getElementById("adminManagementMessage");

        message.textContent = "Creating Admin account...";

        try {

            const response = await fetch(
                "https://g7mass-backend.onrender.com/api/admin/create",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        username,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to create Admin.");
            }

            message.textContent = data.message;

            createAdminForm.reset();

            // Refresh Admin Accounts List
            loadAdminAccounts();

        } catch (error) {

            message.textContent = error.message;
            console.error("Create Admin Error:", error);

        }

    });

}
// Fetch Contact Messages
async function loadContacts() {
    // Start Refresh Animation
refreshMessages.classList.add("spinning");

    try {

        const response = await fetch(
            "https://g7mass-backend.onrender.com/api/admin/contacts",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();
        // Store all contacts for CSV export
allContacts = data.contacts;

        // Handle authentication errors
        if (response.status === 401) {
            sessionStorage.removeItem("adminToken");
            window.location.href = "admin.html";
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to load contacts.");
        }

        // Update total contacts
        totalContacts.textContent = data.total;
        // Calculate Read and Unread messages
const readCount = data.contacts.filter(
    contact => contact.isRead === true
).length;

const unreadCount = data.total - readCount;

// Update Read/Unread statistics
readContacts.textContent = readCount;
unreadContacts.textContent = unreadCount;

        dashboardMessage.textContent =
            data.total === 0
                ? "No contact messages found."
                : "Contact messages loaded successfully.";

        // Clear previous messages
        contactsList.replaceChildren();

        // Display contact messages
        data.contacts.forEach(contact => {

            const card = document.createElement("div");
            card.className = "contact-card";

            const name = document.createElement("h3");
            name.textContent = contact.name;
            // Store message status for filtering
card.dataset.isRead = contact.isRead === true ? "true" : "false";

            const email = document.createElement("p");
            email.textContent = `Email: ${contact.email}`;

            const subject = document.createElement("p");
            subject.textContent = `Subject: ${contact.subject}`;

            const message = document.createElement("p");
            message.textContent = `Message: ${contact.message}`;

            const date = document.createElement("p");
            date.textContent = `Date: ${new Date(contact.createdAt).toLocaleString()}`;
// Display Read/Unread status
const status = document.createElement("p");
const isRead = contact.isRead === true;

status.textContent = isRead ? "Status: Read" : "Status: Unread";
status.style.color = isRead ? "#22c55e" : "#f59e0b";
// Prepare contact card elements
const cardElements = [
    name,
    email,
    subject,
    message,
    date,
    status
];

// Check permissions
const canUpdate =
    adminRole === "superadmin" ||
    adminPermissions.updateContacts;

const canDelete =
    adminRole === "superadmin" ||
    adminPermissions.deleteContacts;

// Show Read/Unread button only if permitted
if (canUpdate) {

    const statusButton = document.createElement("button");

    statusButton.textContent = isRead
        ? "Mark as Unread"
        : "Mark as Read";

    statusButton.className = "status-button";

    statusButton.addEventListener("click", () => {
        const currentIsRead =
            status.textContent === "Status: Read";

        updateContactStatus(
            contact._id,
            !currentIsRead,
            status,
            statusButton
        );
    });

    cardElements.push(statusButton);
}

// Show Delete button only if permitted
if (canDelete) {

    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-button";

    deleteButton.addEventListener("click", () => {
        deleteContact(contact._id, card);
    });

    cardElements.push(deleteButton);
}

// Add elements to contact card
card.append(...cardElements);
     contactsList.appendChild(card);
  });
        // Apply search, filter and pagination
currentPage = 1;
filterMessages();

        } catch (error) {

        console.error("Dashboard error:", error);

        dashboardMessage.textContent =
            "Unable to load messages. Please try again.";

    } finally {

        // Stop Refresh Animation
        refreshMessages.classList.remove("spinning");

    }

}
async function deleteContact(contactId, card) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this message?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(
            `https://g7mass-backend.onrender.com/api/admin/contacts/${contactId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

      // Remove deleted contact card
card.remove();

// Update dashboard statistics
totalContacts.textContent =
    Number(totalContacts.textContent) - 1;

// Update read and unread counts
const remainingCards =
    contactsList.querySelectorAll(".contact-card");

const readCount = Array.from(remainingCards).filter(
    card => card.dataset.isRead === "true"
).length;

readContacts.textContent = readCount;
unreadContacts.textContent =
    remainingCards.length - readCount;

// Refresh search, filter and pagination
filterMessages();

        dashboardMessage.textContent =
            "Contact message deleted successfully!";

    } catch (error) {
        console.error("Delete error:", error);
        alert("Unable to delete contact message.");
    }
}
// Update Contact Read/Unread Status
async function updateContactStatus(contactId, isRead, status, statusButton) {
    try {
        const response = await fetch(
            `https://g7mass-backend.onrender.com/api/admin/contacts/${contactId}/read`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ isRead })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        status.textContent = isRead ? "Status: Read" : "Status: Unread";
        status.style.color = isRead ? "#22c55e" : "#f59e0b";

        statusButton.textContent = isRead
            ? "Mark as Unread"
            : "Mark as Read";
            // Update card status for filtering
const card = status.closest(".contact-card");

if (card) {
    card.dataset.isRead = isRead ? "true" : "false";
}

// Apply current search and filter
filterMessages();

    } catch (error) {
        console.error("Status update error:", error);
        alert("Unable to update message status.");
    }
}
// Logout Function
document.getElementById("logoutButton").addEventListener("click", async function () {

    try {

        await fetch("https://g7mass-backend.onrender.com/api/admin/logout", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

    } catch (error) {
        console.error("Logout tracking error:", error);
    }

    sessionStorage.removeItem("adminToken");

    window.location.href = "admin.html";

});

// Load Admin Activity Logs
async function loadActivityLogs() {
    const activityLogsList =
        document.getElementById("activityLogsList");

    const activityLogsMessage =
        document.getElementById("activityLogsMessage");

    try {
        activityLogsMessage.textContent = "Loading activity logs...";

        const response = await fetch(
            "https://g7mass-backend.onrender.com/api/admin/activity-logs",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load activity logs.");
        }

        activityLogsList.innerHTML = "";

        if (data.logs.length === 0) {
            activityLogsMessage.textContent = "No activity recorded yet.";
            return;
        }

        data.logs.forEach(log => {
            const card = document.createElement("div");
            card.className = "activity-log-card";

         const admin = document.createElement("h3");
admin.textContent = `Admin: ${log.adminUsername}`;

const role = document.createElement("span");
role.className = "activity-role-badge";

role.textContent =
    log.adminRole === "superadmin"
        ? "SUPER ADMIN"
        : "ADMIN";

          const action = document.createElement("p");

action.className = "activity-action";


// Assign color based on activity type
switch (log.action) {
    case "ADMIN_CREATED":
        action.classList.add("activity-created");
        break;

    case "ADMIN_ACTIVATED":
        action.classList.add("activity-activated");
        break;

    case "ADMIN_DEACTIVATED":
        action.classList.add("activity-deactivated");
        break;

    case "PERMISSIONS_UPDATED":
        action.classList.add("activity-permissions");
        break;

    case "CONTACT_UPDATED":
        action.classList.add("activity-updated");
        break;

    case "CONTACT_DELETED":
        action.classList.add("activity-deleted");
        break;
}

action.textContent = `Action: ${log.action}`;
            const description = document.createElement("p");
            description.textContent = log.description;

            const date = document.createElement("p");
            date.textContent = `Date: ${new Date(log.createdAt).toLocaleString()}`;

          card.append(admin, role, action, description, date);

            activityLogsList.appendChild(card);
        });

        activityLogsMessage.textContent =
            `Showing ${data.count} recent activities.`;

    } catch (error) {
        activityLogsMessage.textContent = error.message;
    }
}
// Load Archived Activity Logs
async function loadArchivedActivityLogs() {

    const archivedLogsList =
        document.getElementById("archivedLogsList");

    const archivedLogsMessage =
        document.getElementById("archivedLogsMessage");

    try {
        archivedLogsMessage.textContent = "Loading archived logs...";

        const response = await fetch(
            "https://g7mass-backend.onrender.com/api/admin/archived-activity-logs",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load archived logs.");
        }

        archivedLogsList.innerHTML = "";

        if (data.logs.length === 0) {
            archivedLogsMessage.textContent = "No archived logs found.";
            return;
        }

        data.logs.forEach(log => {

            const card = document.createElement("div");
            card.className = "activity-log-card";

            const admin = document.createElement("h3");
            admin.textContent = `Admin: ${log.adminUsername}`;

            const action = document.createElement("p");
            action.textContent = `Action: ${log.action}`;

            const description = document.createElement("p");
            description.textContent = log.description;

            const date = document.createElement("p");
            date.textContent =
                `Date: ${new Date(log.createdAt).toLocaleString()}`;

            const restoreButton = document.createElement("button");
            restoreButton.textContent = "↩ Restore";
           restoreButton.className = "logs-action-btn restore-one-btn";

            restoreButton.addEventListener("click", async () => {

                try {
                    const restoreResponse = await fetch(
                        `https://g7mass-backend.onrender.com/api/admin/archived-activity-logs/${log._id}/restore`,
                        {
                            method: "PATCH",
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    const restoreData = await restoreResponse.json();

                    if (!restoreResponse.ok) {
                        throw new Error(
                            restoreData.message || "Unable to restore log."
                        );
                    }

                    alert("Activity log restored successfully.");

                    loadArchivedActivityLogs();

                } catch (error) {
                    alert(error.message);
                }

            });

            card.append(admin, action, description, date, restoreButton);

            archivedLogsList.appendChild(card);

        });

        archivedLogsMessage.textContent =
            `Showing ${data.count} archived activities.`;

    } catch (error) {
        archivedLogsMessage.textContent = error.message;
    }
}
// Open Archived Activity Logs
document.getElementById("viewArchivedLogs")
    ?.addEventListener("click", () => {

        document.getElementById("activityLogsSection").hidden = true;

        document.getElementById("archivedLogsSection").hidden = false;

        loadArchivedActivityLogs();
    });


// Back to Active Activity Logs
document.getElementById("backToActivityLogs")
    ?.addEventListener("click", () => {

        document.getElementById("archivedLogsSection").hidden = true;

        document.getElementById("activityLogsSection").hidden = false;

        loadActivityLogs();
    });
    // Restore All Archived Activity Logs
document.getElementById("restoreAllArchivedLogs")
    ?.addEventListener("click", async function () {

        const confirmRestore = confirm(
            "Are you sure you want to restore all archived activity logs?"
        );

        if (!confirmRestore) {
            return;
        }

        try {
            const response = await fetch(
                "https://g7mass-backend.onrender.com/api/admin/archived-activity-logs/restore-all",
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to restore logs.");
            }

            alert(`${data.restoredCount} activity logs restored successfully.`);

            await loadArchivedActivityLogs();

        } catch (error) {
            alert(error.message);
        }
    });
// Clear Admin Activity Logs
document.getElementById("clearActivityLogs")
    .addEventListener("click", async function () {

        const confirmClear = confirm(
          "Are you sure you want to archive all activity logs? You can restore them later."
        );

        if (!confirmClear) {
            return;
        }

        try {

            const response = await fetch(
                "https://g7mass-backend.onrender.com/api/admin/activity-logs",
                {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to clear activity logs.");
            }

           alert(`${data.archivedCount} activity logs archived successfully.`);

            await loadActivityLogs();

        } catch (error) {

            alert(error.message);

        }

    });
// Refresh Activity Logs
document.getElementById("refreshActivityLogs")
    ?.addEventListener("click", () => {
        loadActivityLogs();
    });

    // LOAD HACKATHON STATISTICS
async function loadHackathonStats() {

    try {

        const response = await fetch(
            "https://g7mass-backend.onrender.com/api/hackathon/admin/stats",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load statistics.");
        }

        document.getElementById("totalHackathonRegistrations").textContent =
            data.stats.total;

        document.getElementById("totalSoloParticipants").textContent =
            data.stats.solo;

        document.getElementById("totalTeamRegistrations").textContent =
            data.stats.team;

        document.getElementById("totalFinalists").textContent =
            data.stats.finalists;

    } catch (error) {

        console.error("Hackathon Stats Error:", error);

        const message = document.getElementById("hackathonMessage");

        if (message) {
            message.textContent = error.message;
        }
    }
}
// HACKATHON REGISTRATION DATA
let hackathonRegistrations = [];
// =====================================
// G7MASS CAREER APPLICATIONS
// =====================================

let careerApplications = [];
let careerOpportunities = [];
// =====================================
// LOAD CAREER APPLICATIONS
// =====================================

async function loadCareerApplications() {

    const applicationsList = document.getElementById(
        "careerApplicationsList"
    );

    const message = document.getElementById(
        "careersMessage"
    );

    if (!applicationsList || !message) return;

    message.textContent = "Loading career applications...";
    applicationsList.replaceChildren();

    try {

        const search = document.getElementById(
            "searchCareerApplications"
        )?.value.trim() || "";

        const type = document.getElementById(
            "careerTypeFilter"
        )?.value || "";

        const status = document.getElementById(
            "careerStatusFilter"
        )?.value || "";

        const params = new URLSearchParams({
            limit: "50",
            search,
            type,
            status
        });

        const response = await fetch(
            `https://g7mass-backend.onrender.com/api/careers/admin/applications?${params}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            sessionStorage.removeItem("adminToken");
            window.location.href = "admin.html";
            return;
        }

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load applications."
            );
        }

        careerApplications = data.applications || [];

        // Update statistics
        const totalElement = document.getElementById(
            "totalCareerApplications"
        );

        const studentElement = document.getElementById(
            "totalStudentApplications"
        );

        const internshipElement = document.getElementById(
            "totalInternshipApplications"
        );

        const jobElement = document.getElementById(
            "totalJobApplications"
        );

        if (totalElement) {
            totalElement.textContent = data.pagination.total;
        }

        if (studentElement) {
            studentElement.textContent =
                careerApplications.filter(a =>
                    a.applicationType === "Student"
                ).length;
        }

        if (internshipElement) {
            internshipElement.textContent =
                careerApplications.filter(a =>
                    a.applicationType === "Internship"
                ).length;
        }

        if (jobElement) {
            jobElement.textContent =
                careerApplications.filter(a =>
                    a.applicationType === "Career"
                ).length;
        }

        if (careerApplications.length === 0) {
            message.textContent = "No career applications found.";
            return;
        }

        message.textContent =
            `${data.pagination.total} applications found.`;

        // Render application cards
        careerApplications.forEach(application => {

            const card = document.createElement("div");
            card.className = "hackathon-registration-card";

            const heading = document.createElement("h3");
            heading.textContent = application.fullName;

            const details = document.createElement("div");

            const fields = [
                `Category: ${application.applicationType}`,
                `Opportunity: ${application.opportunity}`,
                `Email: ${application.email}`,
                `Phone: ${application.phone || "N/A"}`,
                `College: ${application.college || "N/A"}`,
                `Course: ${application.course || "N/A"}`,
                `Qualification: ${application.qualification || "N/A"}`,
                `Year: ${application.currentYear || "N/A"}`,
                `Experience: ${application.experience || "N/A"}`,
                `Skills: ${(application.skills || []).join(", ") || "N/A"}`,
                `LinkedIn: ${application.linkedin || "N/A"}`,
                `GitHub: ${application.github || "N/A"}`,
                `Portfolio: ${application.portfolio || "N/A"}`,
                `Current Status: ${application.status}`,
                `Application ID: ${application._id}`,
                `Applied: ${new Date(application.createdAt).toLocaleString()}`
            ];

            fields.forEach(field => {

                const paragraph = document.createElement("p");
                paragraph.textContent = field;

                details.appendChild(paragraph);

            });

            card.append(heading, details);

            // Update application status
            if (adminPermissions.updateCareerApplications ||
                adminRole === "superadmin") {

                const statusSelect = document.createElement("select");

                [
                    "Pending",
                    "Reviewing",
                    "Shortlisted",
                    "Selected",
                    "Rejected"
                ].forEach(value => {

                    const option = document.createElement("option");

                    option.value = value;
                    option.textContent = value;
                    option.selected = application.status === value;

                    statusSelect.appendChild(option);

                });

                const updateButton = document.createElement("button");

                updateButton.textContent = "Update Status";

                updateButton.addEventListener("click", async () => {

                    try {

                        const updateResponse = await fetch(
                            `https://g7mass-backend.onrender.com/api/careers/admin/applications/${application._id}/status`,
                            {
                                method: "PATCH",
                                headers: {
                                    "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                },
                                body: JSON.stringify({
                                    status: statusSelect.value
                                })
                            }
                        );

                        const result = await updateResponse.json();

                        if (!updateResponse.ok) {
                            throw new Error(result.message);
                        }

                        alert("Application status updated successfully.");

                        loadCareerApplications();

                    } catch (error) {

                        alert(error.message);

                    }

                });

                card.append(statusSelect, updateButton);
            }

            // Download Resume
            if (application.resume?.filename &&
                (adminPermissions.viewCareers ||
                 adminRole === "superadmin")) {

                const resumeButton = document.createElement("button");

                resumeButton.textContent = "Download Resume";

                resumeButton.addEventListener("click", async () => {

                    try {

                        const resumeResponse = await fetch(
                            `https://g7mass-backend.onrender.com/api/careers/admin/applications/${application._id}/resume`,
                            {
                                headers: {
                                    "Authorization": `Bearer ${token}`
                                }
                            }
                        );

                        if (!resumeResponse.ok) {
                            const result = await resumeResponse.json();
                            throw new Error(result.message);
                        }

                        const blob = await resumeResponse.blob();

                        const url = URL.createObjectURL(blob);

                        const link = document.createElement("a");

                        link.href = url;
                        link.download = "G7MASS_Resume.pdf";

                        document.body.appendChild(link);
                        link.click();
                        link.remove();

                        URL.revokeObjectURL(url);

                    } catch (error) {

                        alert(error.message);

                    }

                });

                card.appendChild(resumeButton);
            }

            // Delete Application
            if (adminPermissions.deleteCareerApplications ||
                adminRole === "superadmin") {

                const deleteButton = document.createElement("button");

                deleteButton.textContent = "Delete Application";

                deleteButton.addEventListener("click", async () => {

                    if (!confirm("Are you sure you want to delete this application?")) {
                        return;
                    }

                    try {

                        const deleteResponse = await fetch(
                            `https://g7mass-backend.onrender.com/api/careers/admin/applications/${application._id}`,
                            {
                                method: "DELETE",
                                headers: {
                                    "Authorization": `Bearer ${token}`
                                }
                            }
                        );

                        const result = await deleteResponse.json();

                        if (!deleteResponse.ok) {
                            throw new Error(result.message);
                        }

                        alert("Application deleted successfully.");

                        loadCareerApplications();

                    } catch (error) {

                        alert(error.message);

                    }

                });

                card.appendChild(deleteButton);
            }

            applicationsList.appendChild(card);

        });

    } catch (error) {

        console.error("Career Applications Error:", error);

        message.textContent = error.message;

    }
}
// =====================================
// CAREER APPLICATIONS EVENT LISTENERS
// =====================================

let careerSearchTimer;

const careerSearchInput = document.getElementById(
    "searchCareerApplications"
);

if (careerSearchInput) {
    careerSearchInput.addEventListener("input", () => {
        clearTimeout(careerSearchTimer);

        careerSearchTimer = setTimeout(() => {
            loadCareerApplications();
        }, 500);
    });
}

document.getElementById("careerTypeFilter")
    ?.addEventListener("change", loadCareerApplications);

document.getElementById("careerStatusFilter")
    ?.addEventListener("change", loadCareerApplications);

document.getElementById("refreshCareerApplications")
    ?.addEventListener("click", loadCareerApplications);

    // =====================================
// G7MASS CAREER APPLICATIONS CSV EXPORT
// =====================================

function exportCareersCSV() {

    if (!careerApplications.length) {
        alert("No career applications available to export.");
        return;
    }

    const headers = [
        "Full Name",
        "Application Type",
        "Opportunity",
        "Email",
        "Phone",
        "College",
        "Course",
        "Qualification",
        "Current Year",
        "Experience",
        "Skills",
        "LinkedIn",
        "GitHub",
        "Portfolio",
        "Status",
        "Application ID",
        "Applied Date"
    ];

    const escapeCSV = (value) => {
        let text = String(value ?? "");

        if (/^[\s]*[=+\-@]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = careerApplications.map(application => [
        application.fullName,
        application.applicationType,
        application.opportunity,
        application.email,
        application.phone,
        application.college,
        application.course,
        application.qualification,
        application.currentYear,
        application.experience,
        (application.skills || []).join(", "),
        application.linkedin,
        application.github,
        application.portfolio,
        application.status,
        application._id,
        new Date(application.createdAt).toLocaleString()
    ]);

    const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows.map(row => row.map(escapeCSV).join(","))
    ].join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "G7MASS_Career_Applications.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}
// =====================================
// G7MASS CAREER APPLICATIONS EXCEL EXPORT
// =====================================

function exportCareersExcel() {

    if (!careerApplications.length) {
        alert("No career applications available to export.");
        return;
    }

    if (typeof XLSX === "undefined") {
        alert("Excel library is not loaded.");
        return;
    }

    const excelData = careerApplications.map(application => ({
        "Full Name": application.fullName,
        "Application Type": application.applicationType,
        "Opportunity": application.opportunity,
        "Email": application.email,
        "Phone": application.phone,
        "College": application.college,
        "Course": application.course,
        "Qualification": application.qualification,
        "Current Year": application.currentYear,
        "Experience": application.experience,
        "Skills": (application.skills || []).join(", "),
        "LinkedIn": application.linkedin,
        "GitHub": application.github,
        "Portfolio": application.portfolio,
        "Status": application.status,
        "Application ID": application._id,
        "Applied Date": new Date(application.createdAt).toLocaleString()
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Career Applications"
    );

    XLSX.writeFile(
        workbook,
        "G7MASS_Career_Applications.xlsx"
    );
}

// Connect Excel Export Button
document.getElementById("exportCareersExcel")
    ?.addEventListener("click", exportCareersExcel);
// Connect CSV Export Button
document.getElementById("exportCareersCSV")
    ?.addEventListener("click", exportCareersCSV);
    // LOAD CAREER OPPORTUNITIES
// =====================================

async function loadCareerOpportunities() {

    const list = document.getElementById(
        "careerOpportunitiesList"
    );

    if (!list) return;

    list.textContent = "Loading opportunities...";

    try {

        const search = document.getElementById(
            "searchCareerOpportunities"
        )?.value.trim() || "";

        const type = document.getElementById(
            "careerOpportunityTypeFilter"
        )?.value || "";

        const status = document.getElementById(
            "careerOpportunityStatusFilter"
        )?.value || "";

        const params = new URLSearchParams({
            search,
            type,
            status
        });

        const response = await fetch(
            `https://g7mass-backend.onrender.com/api/careers/admin/opportunities?${params}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            sessionStorage.removeItem("adminToken");
            window.location.href = "admin.html";
            return;
        }

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load opportunities."
            );
        }

        careerOpportunities = data.opportunities || [];

        list.replaceChildren();

        if (careerOpportunities.length === 0) {
            list.textContent = "No opportunities found.";
            return;
        }

        careerOpportunities.forEach(opportunity => {

            const card = document.createElement("div");
            card.className = "career-opportunity-card";

            const title = document.createElement("h3");
            title.textContent = opportunity.title;

            const category = document.createElement("p");
            category.textContent =
                "Category: " + opportunity.applicationType;

            const opportunityStatus = document.createElement("p");
            opportunityStatus.textContent =
                "Status: " + opportunity.status;

            const description = document.createElement("p");
            description.textContent = opportunity.description;

            const location = document.createElement("p");
            location.textContent =
                "Location: " + opportunity.location +
                " | " + opportunity.workMode;

            const duration = document.createElement("p");
            duration.textContent =
                "Duration: " + (opportunity.duration || "Not specified");

            const deadline = document.createElement("p");
            deadline.textContent = opportunity.deadline
                ? "Deadline: " + new Date(
                    opportunity.deadline
                ).toLocaleDateString("en-IN")
                : "No deadline";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.dataset.id = opportunity._id;
            editButton.className = "edit-opportunity-btn";
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
           deleteButton.dataset.id = opportunity._id;
          deleteButton.className = "delete-opportunity-btn";

            card.append(
                title,
                category,
                opportunityStatus,
                description,
                location,
                duration,
                deadline,
                editButton,
                deleteButton
            );

            list.appendChild(card);

        });

    } catch (error) {

        console.error("Career Opportunities Error:", error);

        list.textContent = error.message ||
            "Unable to load opportunities.";

    }
}
// CREATE / UPDATE CAREER OPPORTUNITY
// =====================================

const careerOpportunityForm = document.getElementById(
    "careerOpportunityForm"
);

if (careerOpportunityForm) {

    careerOpportunityForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        const message = document.getElementById(
            "opportunityFormMessage"
        );

        const saveButton = document.getElementById(
            "saveOpportunityBtn"
        );

        const editId = document.getElementById(
            "opportunityEditId"
        ).value;

        const opportunityData = {
            applicationType: document.getElementById(
                "opportunityType"
            ).value,

            title: document.getElementById(
                "opportunityTitle"
            ).value.trim(),

            description: document.getElementById(
                "opportunityDescription"
            ).value.trim(),

            workMode: document.getElementById(
                "opportunityWorkMode"
            ).value,

            location: document.getElementById(
                "opportunityLocation"
            ).value.trim() || "Remote",

            duration: document.getElementById(
                "opportunityDuration"
            ).value.trim(),

            deadline: document.getElementById(
                "opportunityDeadline"
            ).value || null,

            status: document.getElementById(
                "opportunityStatus"
            ).value,

            eligibility: document.getElementById(
                "opportunityEligibility"
            ).value.trim(),

            requirements: document.getElementById(
                "opportunityRequirements"
            ).value
                .split("\n")
                .map(item => item.trim())
                .filter(Boolean)
        };

        try {

            saveButton.disabled = true;
            saveButton.textContent = "Saving...";
            message.textContent = "";

            const response = await fetch(
                editId
                    ? `https://g7mass-backend.onrender.com/api/careers/admin/opportunities/${editId}`
                    : "https://g7mass-backend.onrender.com/api/careers/admin/opportunities",
                {
                    method: editId ? "PATCH" : "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify(opportunityData)
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                sessionStorage.removeItem("adminToken");
                window.location.href = "admin.html";
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to save opportunity."
                );
            }

            message.textContent = data.message;
            message.style.color = "#22c55e";

            careerOpportunityForm.reset();

            document.getElementById(
                "opportunityEditId"
            ).value = "";

            document.getElementById(
                "saveOpportunityBtn"
            ).textContent = "Create Opportunity";

            document.getElementById(
                "cancelOpportunityEdit"
            ).hidden = true;

            await loadCareerOpportunities();

        } catch (error) {

            message.textContent = error.message;
            message.style.color = "#ef4444";

        } finally {

            saveButton.disabled = false;

            if (!document.getElementById("opportunityEditId").value) {
                saveButton.textContent = "Create Opportunity";
            }

        }

    });

}
// EDIT CAREER OPPORTUNITY
// =====================================

const careerOpportunitiesList = document.getElementById(
    "careerOpportunitiesList"
);

if (careerOpportunitiesList) {

    careerOpportunitiesList.addEventListener("click", function (e) {

        const editButton = e.target.closest(
            ".edit-opportunity-btn"
        );

        if (!editButton) return;

        const opportunity = careerOpportunities.find(
            item => item._id === editButton.dataset.id
        );

        if (!opportunity) return;

        document.getElementById("opportunityEditId").value =
            opportunity._id;

        document.getElementById("opportunityType").value =
            opportunity.applicationType;

        document.getElementById("opportunityTitle").value =
            opportunity.title;

        document.getElementById("opportunityDescription").value =
            opportunity.description;

        document.getElementById("opportunityWorkMode").value =
            opportunity.workMode;

        document.getElementById("opportunityLocation").value =
            opportunity.location || "";

        document.getElementById("opportunityDuration").value =
            opportunity.duration || "";

        document.getElementById("opportunityDeadline").value =
            opportunity.deadline
                ? new Date(opportunity.deadline)
                    .toISOString().split("T")[0]
                : "";

        document.getElementById("opportunityStatus").value =
            opportunity.status;

        document.getElementById("opportunityEligibility").value =
            opportunity.eligibility || "";

        document.getElementById("opportunityRequirements").value =
            (opportunity.requirements || []).join("\n");

        document.getElementById("saveOpportunityBtn").textContent =
            "Update Opportunity";

        document.getElementById("cancelOpportunityEdit").hidden =
            false;

        document.getElementById("opportunityFormMessage").textContent =
            "Editing: " + opportunity.title;

        document.getElementById("careerOpportunityForm")
            .scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

    });

}
// =====================================
// DELETE CAREER OPPORTUNITY
// =====================================

if (careerOpportunitiesList) {

    careerOpportunitiesList.addEventListener("click", async function (e) {

        const deleteButton = e.target.closest(
            ".delete-opportunity-btn"
        );

        if (!deleteButton) return;

        const opportunityId = deleteButton.dataset.id;

        const opportunity = careerOpportunities.find(
            item => item._id === opportunityId
        );

        if (!opportunity) return;

        const confirmed = confirm(
            `Are you sure you want to delete "${opportunity.title}"?`
        );

        if (!confirmed) return;

        try {

            deleteButton.disabled = true;
            deleteButton.textContent = "Deleting...";

            const response = await fetch(
                `https://g7mass-backend.onrender.com/api/careers/admin/opportunities/${opportunityId}`,
                {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to delete opportunity."
                );
            }

            alert(data.message);

            await loadCareerOpportunities();

        } catch (error) {

            alert(error.message);

            deleteButton.disabled = false;
            deleteButton.textContent = "Delete";

        }

    });

}
// CANCEL CAREER OPPORTUNITY EDIT
// =====================================

const cancelOpportunityEdit = document.getElementById(
    "cancelOpportunityEdit"
);

if (cancelOpportunityEdit) {

    cancelOpportunityEdit.addEventListener("click", function () {

        document.getElementById(
            "careerOpportunityForm"
        ).reset();

        document.getElementById(
            "opportunityEditId"
        ).value = "";

        document.getElementById(
            "saveOpportunityBtn"
        ).textContent = "Create Opportunity";

        cancelOpportunityEdit.hidden = true;

        document.getElementById(
            "opportunityFormMessage"
        ).textContent = "";

    });

}
// CAREER OPPORTUNITY SEARCH & FILTERS
// =====================================

let opportunitySearchTimer;

const opportunitySearchInput = document.getElementById(
    "searchCareerOpportunities"
);

if (opportunitySearchInput) {
    opportunitySearchInput.addEventListener("input", function () {
        clearTimeout(opportunitySearchTimer);

        opportunitySearchTimer = setTimeout(() => {
            loadCareerOpportunities();
        }, 500);
    });
}

document.getElementById(
    "careerOpportunityTypeFilter"
)?.addEventListener("change", loadCareerOpportunities);

document.getElementById(
    "careerOpportunityStatusFilter"
)?.addEventListener("change", loadCareerOpportunities);
// LOAD HACKATHON REGISTRATIONS
async function loadHackathonRegistrations() {

    const registrationsList =
        document.getElementById("hackathonRegistrationsList");

    const message =
        document.getElementById("hackathonMessage");

    if (!registrationsList || !message) return;

    message.textContent = "Loading registrations...";
    registrationsList.replaceChildren();

    try {

        const response = await fetch(
            "https://g7mass-backend.onrender.com/api/hackathon/admin/registrations",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load registrations."
            );
        }

        const registrations = data.registrations || [];
        hackathonRegistrations = registrations;
        if (registrations.length === 0) {
            message.textContent = "No hackathon registrations found.";
            return;
        }

        message.textContent =
            `Total ${registrations.length} registrations found.`;

        registrations.forEach(registration => {

            const card = document.createElement("div");
            card.className = "hackathon-registration-card";

            const heading = document.createElement("h3");
            heading.textContent = registration.fullName;

            const details = document.createElement("div");

            const fields = [
                `Email: ${registration.email}`,
                `Phone: ${registration.phone}`,
                `College: ${registration.college}`,
                `Academic Year: ${registration.academicYear}`,
                `Participation: ${registration.participationType}`,
                `Team Name: ${registration.teamName || "N/A"}`,
                `Track: ${registration.track}`,
                `Status: ${registration.status}`,
                `Registration ID: ${registration._id}`
            ];

            fields.forEach(field => {
                const paragraph = document.createElement("p");
                paragraph.textContent = field;
                details.appendChild(paragraph);
            });

            card.append(heading, details);
            registrationsList.appendChild(card);

        });

    } catch (error) {

        console.error("Hackathon Registrations Error:", error);
        message.textContent = error.message;

    }
}

// PROFESSIONAL HACKATHON CSV EXPORT
function exportHackathonCSV() {

    if (!hackathonRegistrations.length) {
        alert("No hackathon registrations available to export.");
        return;
    }

    const headers = [
        "Full Name",
        "Email",
        "Phone",
        "College",
        "Academic Year",
        "Participation Type",
        "Team Name",
        "Team Members",
        "Hackathon Track",
        "Project Idea",
        "Registration Status",
        "Registration ID"
    ];

    const escapeCSV = (value) => {
        let text = String(value ?? "");

        if (/^[\s]*[=+\-@]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = hackathonRegistrations.map(registration => [
        registration.fullName,
        registration.email,
        registration.phone,
        registration.college,
        registration.academicYear,
        registration.participationType,
        registration.teamName || "N/A",
        Array.isArray(registration.teamMembers)
            ? registration.teamMembers.join("; ")
            : registration.teamMembers || "N/A",
        registration.track,
        registration.projectIdea,
        registration.status,
        registration._id
    ]);

    const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows.map(row => row.map(escapeCSV).join(","))
    ].join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const date = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `G7MASS_Hackathon_Registrations_${date}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    console.log("Hackathon CSV exported successfully.");
}
// EXCEL EXPORT
function exportHackathonExcel() {

    if (!hackathonRegistrations.length) {
        alert("No hackathon registrations available to export.");
        return;
    }

    if (typeof XLSX === "undefined") {
        alert("Excel library not loaded. Please refresh the page.");
        return;
    }

    const headers = [
        "Full Name",
        "Email",
        "Phone",
        "College",
        "Academic Year",
        "Participation Type",
        "Team Name",
        "Team Members",
        "Hackathon Track",
        "Project Idea",
        "Registration Status",
        "Registration ID"
    ];

    const rows = hackathonRegistrations.map(registration => [
        registration.fullName || "",
        registration.email || "",
        registration.phone || "",
        registration.college || "",
        registration.academicYear || "",
        registration.participationType || "",
        registration.teamName || "N/A",

        Array.isArray(registration.teamMembers)
            ? registration.teamMembers.join(", ")
            : registration.teamMembers || "N/A",

        registration.track || "",
        registration.projectIdea || "",
        registration.status || "",
        registration._id || ""
    ]);

    // Create worksheet
    const worksheet = XLSX.utils.aoa_to_sheet([
        headers,
        ...rows
    ]);

    // Automatic column widths
    worksheet["!cols"] = headers.map((header, index) => {
        const maxLength = Math.max(
            header.length,
            ...rows.map(row =>
                String(row[index] ?? "").length
            )
        );

        return {
            wch: Math.min(Math.max(maxLength + 3, 15), 45)
        };
    });

    // Freeze header row
    worksheet["!freeze"] = {
        xSplit: 0,
        ySplit: 1
    };

    // Enable filters
    worksheet["!autofilter"] = {
        ref: worksheet["!ref"]
    };

    // Style header
    headers.forEach((header, index) => {

        const cellAddress = XLSX.utils.encode_cell({
            r: 0,
            c: index
        });

        if (!worksheet[cellAddress]) return;

        worksheet[cellAddress].s = {
            font: {
                bold: true,
                color: { rgb: "FFFFFF" },
                sz: 12
            },
            fill: {
                fgColor: { rgb: "172554" }
            },
            alignment: {
                horizontal: "center",
                vertical: "center",
                wrapText: true
            }
        };
    });

    // Create workbook
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Hackathon Registrations"
    );

    // Export date
    const date = new Date().toISOString().slice(0, 10);

    XLSX.writeFile(
        workbook,
        `G7MASS_Hackathon_Registrations_${date}.xlsx`
    );

    console.log("Hackathon Excel exported successfully.");
}
// HACKATHON REFRESH
// HACKATHON REFRESH


if (token) {
    initializeDashboard();
}

// Refresh Messages Button Click
if (refreshMessages) {
    refreshMessages.addEventListener("click", () => {
        loadContacts();
    });
}
// EXPORT CONTACT MESSAGES TO CSV
function exportContactsCSV() {

    if (!allContacts.length) {
        alert("No contact messages available to export.");
        return;
    }

    const headers = [
        "Name",
        "Email",
        "Subject",
        "Message",
        "Status",
        "Date"
    ];

    const escapeCSV = (value) => {
        let text = String(value ?? "");

        if (/^[\s]*[=+\-@]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = allContacts.map(contact => [
        contact.name,
        contact.email,
        contact.subject,
        contact.message,
        contact.isRead ? "Read" : "Unread",
        new Date(contact.createdAt).toLocaleString()
    ]);

    const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows.map(row => row.map(escapeCSV).join(","))
    ].join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "G7MASS_Contact_Messages.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

// CONTACT CSV EXPORT
const exportCSV = document.getElementById("exportCSV");

if (exportCSV) {
    exportCSV.addEventListener("click", () => {
        exportContactsCSV();
    });
}


// HACKATHON CSV EXPORT
const exportHackathonCSVButton =
    document.getElementById("exportHackathonCSV");

if (exportHackathonCSVButton) {
    exportHackathonCSVButton.addEventListener("click", () => {
        exportHackathonCSV();
    });
}


// HACKATHON EXCEL EXPORT
const exportHackathonExcelButton =
    document.getElementById("exportHackathonExcel");

if (exportHackathonExcelButton) {
    exportHackathonExcelButton.addEventListener("click", () => {
        exportHackathonExcel();
    });
}