// =====================================
// G7MASS - DYNAMIC CAREERS SYSTEM
// =====================================

console.log("G7MASS CAREERS JS LOADED");

const CAREERS_API = "https://g7mass-backend.onrender.com/api/careers";

const opportunityContainers = {
    Student: document.getElementById("studentsOpportunityList"),
    Internship: document.getElementById("internshipsOpportunityList"),
    Career: document.getElementById("careersOpportunityList")
};


// =====================================
// CREATE OPPORTUNITY CARD
// =====================================

function createOpportunityCard(opportunity) {

    const card = document.createElement("div");
    card.className = "careers-opportunity-card";

    const title = document.createElement("h3");
    title.textContent = opportunity.title;

    const description = document.createElement("p");
    description.textContent = opportunity.description;

    const meta = document.createElement("div");
    meta.className = "careers-opportunity-meta";

    const tags = [
        opportunity.workMode,
        opportunity.location,
        opportunity.duration
    ].filter(Boolean);

    tags.forEach(tag => {

        const span = document.createElement("span");
        span.className = "careers-tag";
        span.textContent = tag;

        meta.appendChild(span);

    });

    const status = document.createElement("span");
    status.className = "careers-status";
    status.textContent = "Applications Open";

    const applyButton = document.createElement("button");

    applyButton.type = "button";
    applyButton.className = "careers-btn careers-btn-primary";
    applyButton.textContent = "Apply Now";

    applyButton.dataset.opportunityId = opportunity._id;
    applyButton.dataset.opportunityTitle = opportunity.title;
    applyButton.dataset.applicationType = opportunity.applicationType;

    card.append(
        title,
        description,
        meta,
        status,
        applyButton
    );

    return card;
}


// =====================================
// LOAD PUBLISHED OPPORTUNITIES
// =====================================

async function loadCareerOpportunities() {

    Object.values(opportunityContainers).forEach(container => {

        if (container) {
            container.replaceChildren();
        }

    });

    try {

        const response = await fetch(
            `${CAREERS_API}/opportunities`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load opportunities."
            );
        }

        const opportunities = data.opportunities || [];

        Object.entries(opportunityContainers).forEach(
            ([type, container]) => {

                if (!container) return;

                const filtered = opportunities.filter(
                    opportunity =>
                        opportunity.applicationType === type
                );

                if (filtered.length === 0) {

                    const emptyMessage = document.createElement("p");

                    emptyMessage.className = "careers-empty-message";

                    emptyMessage.textContent =
                        "No active opportunities at the moment. Please check back soon.";

                    container.appendChild(emptyMessage);

                    return;
                }

                filtered.forEach(opportunity => {

                    container.appendChild(
                        createOpportunityCard(opportunity)
                    );

                });

            }
        );

    } catch (error) {

        console.error("Careers Loading Error:", error);

        Object.values(opportunityContainers).forEach(container => {

            if (!container) return;

            container.replaceChildren();

            const errorMessage = document.createElement("p");

            errorMessage.textContent =
                "Unable to load opportunities. Please try again later.";

            container.appendChild(errorMessage);

        });

    }
}


// =====================================
// INITIALIZE CAREERS PAGE
// =====================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        loadCareerOpportunities
    );

} else {

    loadCareerOpportunities();

}


// =====================================
// APPLICATION FORM ELEMENTS
// =====================================

const applicationModal =
    document.getElementById("careerApplicationModal");

const applicationForm =
    document.getElementById("careerApplicationForm");

const applicationTypeInput =
    document.getElementById("applicationType");

const applicationOpportunityInput =
    document.getElementById("applicationOpportunity");

const applicationTitle =
    document.getElementById("applicationOpportunityTitle");

const applicationMessage =
    document.getElementById("applicationFormMessage");

const resumeInput =
    document.getElementById("applicationResume");

const resumeGroup =
    document.getElementById("resumeUploadGroup");

const submitApplicationButton =
    document.getElementById("submitCareerApplication");


// =====================================
// SHOW APPLICATION MESSAGE
// =====================================

function showApplicationMessage(message, isError = false) {

    applicationMessage.replaceChildren();

    applicationMessage.textContent = message;

    applicationMessage.style.color =
        isError ? "#ef4444" : "#22c55e";

}


// =====================================
// APPLICATION SUCCESS SCREEN
// =====================================

function showApplicationSuccess(applicationId) {

    applicationMessage.replaceChildren();

    applicationMessage.style.color = "#22c55e";

    const successHeading = document.createElement("h3");

    successHeading.textContent =
        "Application Submitted Successfully!";


    const successText = document.createElement("p");

    successText.textContent =
        "Thank you for applying to G7MASS. Your application has been received.";


    const idLabel = document.createElement("p");

    idLabel.textContent =
        "Save your Application ID to track your application:";


    const idValue = document.createElement("strong");

    idValue.textContent = applicationId;

    idValue.style.display = "block";
    idValue.style.padding = "12px";
    idValue.style.margin = "10px 0";
    idValue.style.background = "#172235";
    idValue.style.borderRadius = "8px";
    idValue.style.color = "#00d2ff";
    idValue.style.wordBreak = "break-all";
    idValue.style.userSelect = "text";


    // COPY APPLICATION ID BUTTON

    const copyButton = document.createElement("button");

    copyButton.type = "button";

    copyButton.textContent = "Copy Application ID";

    copyButton.addEventListener("click", async () => {

        try {

            if (navigator.clipboard && window.isSecureContext) {

                await navigator.clipboard.writeText(applicationId);

            } else {

                const temporaryInput =
                    document.createElement("textarea");

                temporaryInput.value = applicationId;

                document.body.appendChild(temporaryInput);

                temporaryInput.select();

                const copied = document.execCommand("copy");

                temporaryInput.remove();

                if (!copied) {
                    throw new Error("Copy failed");
                }

            }

            copyButton.textContent = "Copied Successfully!";

        } catch {

            copyButton.textContent =
                "Please copy the ID manually.";

        }

    });


    applicationMessage.append(
        successHeading,
        successText,
        idLabel,
        idValue,
        copyButton
    );


    // HIDE FORM FIELDS AFTER SUCCESS

    Array.from(applicationForm.elements).forEach(element => {

        element.disabled = true;

    });

    submitApplicationButton.hidden = true;


    // KEEP SUCCESS MODAL OPEN

    applicationModal.classList.add("active");

    applicationModal.style.display = "flex";


    applicationMessage.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// =====================================
// OPEN APPLICATION FORM
// =====================================

document.addEventListener("click", event => {

    const button = event.target.closest(".careers-btn-primary");

    if (!button || !button.dataset.opportunityTitle) return;

    applicationForm.reset();

    Array.from(applicationForm.elements).forEach(element => {
        element.disabled = false;
    });

    submitApplicationButton.hidden = false;

    submitApplicationButton.disabled = false;

    submitApplicationButton.textContent = "Submit Application";


    const title = button.dataset.opportunityTitle;

    const type = button.dataset.applicationType;

    applicationTypeInput.value = type;

    applicationOpportunityInput.value = title;

    applicationTitle.textContent = title;

    applicationMessage.replaceChildren();


    // RESUME VALIDATION

    const resumeRequired =
        type === "Internship" || type === "Career";

    resumeInput.required = resumeRequired;

    resumeGroup.querySelector("label").textContent =
        resumeRequired
            ? "Upload Resume (PDF) *"
            : "Upload Resume (PDF)";


    applicationModal.classList.add("active");

    applicationModal.style.display = "flex";

});


// =====================================
// CLOSE APPLICATION FORM
// =====================================

const closeApplicationButton =
    document.getElementById("closeApplicationModal");

if (closeApplicationButton) {

    closeApplicationButton.addEventListener("click", () => {

        applicationModal.classList.remove("active");

        applicationModal.style.display = "";

    });

}


applicationModal.addEventListener("click", event => {

    if (event.target === applicationModal) {

        applicationModal.classList.remove("active");

        applicationModal.style.display = "";

    }

});


// =====================================
// SUBMIT APPLICATION
// =====================================

console.log("SUBMIT EVENT LISTENER ATTACHED");

applicationForm.addEventListener("submit", async event => {

    event.preventDefault();

    event.stopImmediatePropagation();

    console.log("APPLICATION FORM SUBMIT EVENT WORKING");

    showApplicationMessage("");


    // RESUME VALIDATION

    const file = resumeInput.files[0];

    if (file && file.size > 5 * 1024 * 1024) {

        showApplicationMessage(
            "Resume must be smaller than 5 MB.",
            true
        );

        return;
    }

    if (file && file.type !== "application/pdf") {

        showApplicationMessage(
            "Only PDF resumes are accepted.",
            true
        );

        return;
    }


    const formData = new FormData(applicationForm);


    submitApplicationButton.disabled = true;

    submitApplicationButton.textContent = "Submitting...";


    try {

        // SEND APPLICATION TO BACKEND

        const response = await fetch(`${CAREERS_API}/apply`, {

            method: "POST",

            body: formData

        });


        const data = await response.json();

        console.log("APPLICATION RESPONSE:", data);


        if (!response.ok || data.success === false) {

            throw new Error(
                data.message || "Application submission failed."
            );

        }


        // GET APPLICATION ID

        const applicationId =
            data.applicationId ||
            data.application?._id ||
            data.application?.applicationId ||
            data._id;


        if (!applicationId) {

            console.error("APPLICATION ID MISSING:", data);

            throw new Error(
                "Application submitted, but Application ID was not returned by the server."
            );

        }


        console.log("APPLICATION ID:", applicationId);


        // SHOW SUCCESS SCREEN

        showApplicationSuccess(String(applicationId));


        // RESET FORM DATA

        applicationForm.reset();


    } catch (error) {

        console.error("APPLICATION SUBMISSION ERROR:", error);

        showApplicationMessage(
            error.message || "Application submission failed.",
            true
        );

    } finally {

        // RESTORE BUTTON ONLY IF SUBMISSION FAILED

        const successVisible =
            applicationMessage.querySelector("strong");

        if (!successVisible) {

            submitApplicationButton.disabled = false;

            submitApplicationButton.hidden = false;

            submitApplicationButton.textContent =
                "Submit Application";

        }

    }

});


// =====================================
// APPLICATION TRACKING
// =====================================

const trackingForm =
    document.getElementById("applicationTrackingForm");

const trackingResult =
    document.getElementById("trackingResult");

const trackButton =
    document.getElementById("trackApplicationBtn");


trackingForm.addEventListener("submit", async event => {

    event.preventDefault();

    trackingResult.replaceChildren();


    const applicationId = document
        .getElementById("trackingApplicationId")
        .value.trim();


    const email = document
        .getElementById("trackingEmail")
        .value.trim();


    trackButton.disabled = true;

    trackButton.textContent = "Checking...";


    try {

        const response = await fetch(`${CAREERS_API}/track`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                applicationId,

                email

            })

        });


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.message || "Unable to track application."
            );

        }


        const application = data.application;


        const card = document.createElement("div");

        card.className = "tracking-result-card";


        const heading = document.createElement("h3");

        heading.textContent = "Application Details";

        card.appendChild(heading);


        const details = [

            ["Opportunity", application.opportunity],

            ["Category", application.applicationType],

            [
                "Applied On",
                application.appliedAt
                    ? new Date(application.appliedAt).toLocaleString("en-IN")
                    : "Not available"
            ],

            [
                "Last Updated",
                application.lastUpdated
                    ? new Date(application.lastUpdated).toLocaleString("en-IN")
                    : "Not available"
            ]

        ];


        details.forEach(([label, value]) => {

            const paragraph = document.createElement("p");

            paragraph.textContent =
                `${label}: ${value || "Not available"}`;

            card.appendChild(paragraph);

        });


        const status = document.createElement("span");

        status.className = "tracking-status";

        status.textContent =
            `Status: ${application.status || "Submitted"}`;


        card.appendChild(status);

        trackingResult.appendChild(card);


    } catch (error) {

        const message = document.createElement("p");

        message.textContent = error.message;

        message.style.color = "#ef4444";

        trackingResult.appendChild(message);


    } finally {

        trackButton.disabled = false;

        trackButton.textContent = "Track Application";

    }

});