// Get Admin Authentication Token
const token = sessionStorage.getItem("adminToken");

// Check whether admin is logged in
if (!token) {
    window.location.href = "admin.html";
}

// Get Dashboard Elements
const totalContacts = document.getElementById("totalContacts");
const readContacts = document.getElementById("readContacts");
const unreadContacts = document.getElementById("unreadContacts");
// Pagination Elements
const previousPage = document.getElementById("previousPage");
const nextPage = document.getElementById("nextPage");
const pageInfo = document.getElementById("pageInfo");
// Refresh Messages Button
const refreshMessages = document.getElementById("refreshMessages");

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

// Fetch Contact Messages
async function loadContacts() {
    // Start Refresh Animation
refreshMessages.classList.add("spinning");

    try {

        const response = await fetch(
            "http://localhost:5000/api/admin/contacts",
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
// Toggle Read/Unread status button
const statusButton = document.createElement("button");

statusButton.textContent = isRead ? "Mark as Unread" : "Mark as Read";
statusButton.className = "status-button";

statusButton.addEventListener("click", () => {
    const currentIsRead = status.textContent === "Status: Read";

    updateContactStatus(
        contact._id,
        !currentIsRead,
        status,
        statusButton
    );
});
            const deleteButton = document.createElement("button");
deleteButton.textContent = "Delete";
deleteButton.className = "delete-button";

deleteButton.addEventListener("click", () => {
    deleteContact(contact._id, card);
});
card.append(name, email, subject, message, date, status, statusButton, deleteButton);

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
            `http://localhost:5000/api/admin/contacts/${contactId}`,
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
            `http://localhost:5000/api/admin/contacts/${contactId}/read`,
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
document.getElementById("logoutButton").addEventListener("click", function () {

    sessionStorage.removeItem("adminToken");

    window.location.href = "admin.html";

});
// Export Contact Messages to CSV
function exportContactsCSV() {

    if (allContacts.length === 0) {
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

    const rows = allContacts.map(contact => [
        contact.name,
        contact.email,
        contact.subject,
        contact.message,
        contact.isRead ? "Read" : "Unread",
        new Date(contact.createdAt).toLocaleString()
    ]);

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value ?? "").replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "G7MASS_Contact_Messages.csv";

    link.click();

    URL.revokeObjectURL(url);
}
// Load contacts
if (token) {
    loadContacts();
}
// Refresh Messages Button Click
refreshMessages.addEventListener("click", () => {
    loadContacts();
});
// Export CSV Button Click
const exportCSV = document.getElementById("exportCSV");

exportCSV.addEventListener("click", () => {
    exportContactsCSV();
});