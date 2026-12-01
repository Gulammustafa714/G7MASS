// Select the mobile menu button
const menuToggle = document.getElementById("menuToggle");

// Select the navigation menu
const navMenu = document.getElementById("navMenu");

// Open or close the mobile menu
menuToggle.addEventListener("click", function () {

    // Toggle the active class
    navMenu.classList.toggle("active");

    // Check whether the menu is open
    const isOpen = navMenu.classList.contains("active");

    // Update accessibility information
    menuToggle.setAttribute("aria-expanded", isOpen);

});

// Close the menu after clicking a navigation link
const navLinks = navMenu.querySelectorAll("a");

navLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        navMenu.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");

    });

});

// CONTACT FORM FUNCTIONALITY

const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");

contactForm.addEventListener("submit", async function (event) {

    // Prevent page refresh
    event.preventDefault();

    // Collect form data
    const formData = new FormData(contactForm);

    const contactData = {
        name: formData.get("name"),
        email: formData.get("email"),
        subject: formData.get("subject"),
        message: formData.get("message")
    };

    // Show sending message
    formMessage.textContent = "Sending your message...";
    formMessage.style.color = "#55d6a0";

    try {

        // Send data to backend
        const response = await fetch(
            "http://localhost:5000/api/contact",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(contactData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        // Display backend response
        formMessage.textContent = result.message;
        formMessage.style.color = "#55d6a0";

        // Clear form
        contactForm.reset();

    } catch (error) {

        formMessage.textContent =
            "Something went wrong. Please try again.";

        formMessage.style.color = "#ff6b6b";

        console.error("Contact Form Error:", error);

    }

});
// G7MASS LOADING SCREEN

window.addEventListener("load", function () {
    const loader = document.getElementById("loader");

    setTimeout(function () {
        loader.style.display = "none";
    }, 1000);
});
// SCROLL REVEAL ANIMATION

const revealElements = document.querySelectorAll(
    ".about, .technology, .products, .services, .contact"
);

const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add("reveal");
            entry.target.classList.add("active");
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15
});

revealElements.forEach(function (element) {
    element.classList.add("reveal");
    revealObserver.observe(element);
});
// BACK TO TOP BUTTON

const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
        backToTop.style.display = "block";
    } else {
        backToTop.style.display = "none";
    }
});

backToTop.addEventListener("click", function () {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// INVENTORY SEARCH AND FILTER

const productSearch = document.getElementById("productSearch");
const stockFilter = document.getElementById("stockFilter");
const inventoryProducts = document.querySelectorAll(".inventory-product");

function filterInventory() {
    const searchValue = productSearch.value.toLowerCase();
    const filterValue = stockFilter.value;

    inventoryProducts.forEach(function (product) {
        const productName = product.querySelector("span").textContent.toLowerCase();
        const stockStatus = product.dataset.stock;

        const matchesSearch = productName.includes(searchValue);
        const matchesFilter =
            filterValue === "all" || stockStatus === filterValue;

        product.style.display =
            matchesSearch && matchesFilter ? "flex" : "none";
    });
}

if (productSearch && stockFilter) {
    productSearch.addEventListener("input", filterInventory);
    stockFilter.addEventListener("change", filterInventory);
}
// G7MASS Cookie Consent

const cookieBanner = document.getElementById("cookieBanner");
const acceptCookies = document.getElementById("acceptCookies");
const rejectCookies = document.getElementById("rejectCookies");

// Check previously saved preference
const cookieChoice = localStorage.getItem("g7massCookieChoice");

if (cookieBanner) {

    if (cookieChoice) {
        cookieBanner.style.display = "none";
    }

    // Accept optional cookies
    if (acceptCookies) {
        acceptCookies.addEventListener("click", function () {

            localStorage.setItem("g7massCookieChoice", "accepted");

            cookieBanner.style.display = "none";

        });
    }

    // Reject optional cookies
    if (rejectCookies) {
        rejectCookies.addEventListener("click", function () {

            localStorage.setItem("g7massCookieChoice", "rejected");

            cookieBanner.style.display = "none";

        });
    }
}

// Connect G7MASS frontend with backend
fetch("http://localhost:5000/api")
    .then(response => response.json())
    .then(data => {
    console.log("Backend Response:", data);

    document.getElementById("backend-message").textContent = data.message;
})
    .catch(error => {
        console.error("Backend Connection Error:", error);
    });
