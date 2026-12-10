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



// FORM MESSAGE ELEMENT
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
            "https://g7mass-backend.onrender.com/api/contact",
            {
                method: "POST",

               headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("g7massUserToken")}`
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
    error.message || "Something went wrong. Please try again.";

        formMessage.style.color = "#ff6b6b";

        console.error("Contact Form Error:", error);

    }

});
// G7MASS PREMIUM LOADING SCREEN

window.addEventListener("load", function () {

    const loader = document.getElementById("loader");

    if (!loader) return;

    setTimeout(function () {

        loader.classList.add("loader-hidden");

        setTimeout(function () {
            loader.style.display = "none";
        }, 800);

    }, 1200);

});
// SCROLL REVEAL ANIMATION

const revealElements = document.querySelectorAll(
    ".about, .technology, .products, .services, .contact, .project-card"
);

// Stagger project card animations
const projectCards = document.querySelectorAll(".project-card");

projectCards.forEach(function (card, index) {
    const delay = (index % 3) * 0.15;
    card.style.setProperty("--delay", `${delay}s`);
});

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
fetch("https://g7mass-backend.onrender.com/api")
    .then(response => response.json())
    .then(data => {
    console.log("Backend Response:", data);

    document.getElementById("backend-message").textContent = data.message;
})
    .catch(error => {
        console.error("Backend Connection Error:", error);
    });

   // G7MASS BUSINESS DIVISION POPUP

const businessModal = document.getElementById("businessModal");
const businessModalTitle = document.getElementById("businessModalTitle");
const businessModalDescription = document.getElementById("businessModalDescription");
const closeBusinessModal = document.getElementById("closeBusinessModal");
const businessModalContact = document.getElementById("businessModalContact");

const businessDetails = {
    "G7MASS AI": "Explore Artificial Intelligence, Machine Learning and intelligent systems designed to solve real-world problems.",

    "G7MASS Software": "Discover software applications, web development and digital products built to improve everyday experiences.",

    "G7MASS Cloud": "Learn about cloud computing, scalable infrastructure and modern cloud-based technologies.",

    "G7MASS Cyber": "Explore cybersecurity, digital protection and strategies for creating safer online experiences.",

    "G7MASS Digital Commerce": "Discover e-commerce platforms, digital business solutions and modern online shopping experiences.",

    "G7MASS Technology Services": "Explore technology-driven solutions, digital transformation and services for business challenges."
};
// G7MASS BUSINESS LEARNING CONTENT

const businessLearningDetails = {

    "G7MASS AI": {
        meaning: "Artificial Intelligence (AI) enables computers to perform tasks that normally require human intelligence, such as learning, problem-solving and understanding language.",
        advantages: "Automation, faster decision-making, improved productivity, data analysis and personalized experiences.",
        applications: "Chatbots, virtual assistants, healthcare, education, fraud detection, recommendation systems and self-driving technology.",
        audience: "Students, developers, researchers, businesses, entrepreneurs and anyone interested in intelligent technology."
    },

    "G7MASS Software": {
        meaning: "Software development is the process of designing, creating and maintaining applications and computer programs.",
        advantages: "Automates tasks, solves problems, improves productivity and creates digital products.",
        applications: "Websites, mobile apps, business software, educational platforms and management systems.",
        audience: "Students, programmers, software engineers, startups and businesses."
    },

    "G7MASS Cloud": {
        meaning: "Cloud computing provides computing resources such as storage, servers and software through the internet.",
        advantages: "Flexible scaling, remote access, reduced infrastructure costs and easier deployment.",
        applications: "Cloud storage, website hosting, online databases, application deployment and backup systems.",
        audience: "Developers, IT professionals, startups, enterprises and students."
    },

    "G7MASS Cyber": {
        meaning: "Cybersecurity protects computers, networks, applications and digital information from unauthorized access and cyberattacks.",
        advantages: "Better data protection, reduced security risks, privacy and safer digital operations.",
        applications: "Network security, secure websites, encryption, threat detection and identity protection.",
        audience: "Students, security professionals, developers, organizations and everyday internet users."
    },

    "G7MASS Digital Commerce": {
        meaning: "Digital commerce involves buying and selling products or services through digital platforms and online technologies.",
        advantages: "Wider customer reach, convenient shopping, digital payments and business growth opportunities.",
        applications: "Online stores, payment gateways, product marketplaces and digital subscriptions.",
        audience: "Entrepreneurs, retailers, businesses, developers and online customers."
    },

    "G7MASS Technology Services": {
        meaning: "Technology services help individuals and organizations use digital tools and IT systems to solve technical and business challenges.",
        advantages: "Improved efficiency, technical support, better systems and digital transformation.",
        applications: "IT consulting, system integration, technical support and technology planning.",
        audience: "Businesses, startups, organizations, IT professionals and technology learners."
    }

};
// BUSINESS DIVISION INTRODUCTIONS

const businessIntroductionDetails = {

    "G7MASS AI": {
        title: "Introduction to Artificial Intelligence",
        intro: "Artificial Intelligence enables machines to perform tasks that normally require human intelligence, such as learning, problem-solving, understanding language and generating content."
    },

    "G7MASS Software": {
        title: "Introduction to Software Development",
        intro: "Software Development is the process of designing, building, testing and maintaining applications and computer programs that solve real-world problems."
    },

    "G7MASS Cloud": {
        title: "Introduction to Cloud Computing",
        intro: "Cloud Computing allows users and businesses to access computing resources, storage, databases and applications over the internet without managing all the physical infrastructure themselves."
    },

    "G7MASS Cyber": {
        title: "Introduction to Cybersecurity",
        intro: "Cybersecurity focuses on protecting computers, networks, applications and sensitive information from cyberattacks, unauthorized access and digital threats."
    },

    "G7MASS Digital Commerce": {
        title: "Introduction to Digital Commerce",
        intro: "Digital Commerce involves buying and selling products or services through digital platforms, including online stores, digital payments and electronic transactions."
    },

    "G7MASS Technology Services": {
        title: "Introduction to Technology Services",
        intro: "Technology Services help individuals and businesses use IT solutions, software, infrastructure and digital systems to improve productivity and solve technical challenges."
    }

};
// BUSINESS DIVISION WORKING DETAILS

const businessWorkingDetails = {

    "G7MASS AI": {
        title: "How Does Artificial Intelligence Work?",
        steps: [
            {
                title: "Data Collection",
                text: "AI collects information from different sources such as text, images and numbers."
            },
            {
                title: "Data Processing",
                text: "The system processes data and identifies useful patterns and relationships."
            },
            {
                title: "Model Training",
                text: "Machine learning models learn patterns from training data."
            },
            {
                title: "Prediction & Results",
                text: "AI uses what it has learned to generate predictions, recommendations or responses."
            }
        ]
    },

    "G7MASS Software": {
        title: "How Does Software Development Work?",
        steps: [
            {
                title: "Planning",
                text: "Developers understand user requirements and decide what the software needs to accomplish."
            },
            {
                title: "Design",
                text: "The software architecture, interface and functionality are planned."
            },
            {
                title: "Development & Testing",
                text: "Developers write code, test features and fix errors."
            },
            {
                title: "Deployment",
                text: "The completed software is released, maintained and improved."
            }
        ]
    },

    "G7MASS Cloud": {
        title: "How Does Cloud Computing Work?",
        steps: [
            {
                title: "Cloud Infrastructure",
                text: "Cloud providers operate remote servers, storage systems and networking infrastructure."
            },
            {
                title: "Resource Allocation",
                text: "Computing resources are allocated according to user or business requirements."
            },
            {
                title: "Internet Access",
                text: "Users access applications, files and computing resources through the internet."
            },
            {
                title: "Management & Scaling",
                text: "Cloud resources are monitored, secured and scaled according to demand."
            }
        ]
    },

    "G7MASS Cyber": {
        title: "How Does Cybersecurity Work?",
        steps: [
            {
                title: "Threat Identification",
                text: "Security teams identify potential vulnerabilities and digital threats."
            },
            {
                title: "Protection",
                text: "Firewalls, encryption and access controls help protect systems and information."
            },
            {
                title: "Monitoring",
                text: "Security tools monitor networks and systems for suspicious activities."
            },
            {
                title: "Response & Recovery",
                text: "Security teams investigate incidents, contain threats and restore affected systems."
            }
        ]
    },

    "G7MASS Digital Commerce": {
        title: "How Does Digital Commerce Work?",
        steps: [
            {
                title: "Online Store",
                text: "Businesses display their products and services through digital platforms."
            },
            {
                title: "Customer Selection",
                text: "Customers explore products, compare options and add items to their cart."
            },
            {
                title: "Digital Payment",
                text: "Customers complete purchases using supported online payment methods."
            },
            {
                title: "Order Fulfillment",
                text: "Businesses process orders and arrange product delivery or digital service access."
            }
        ]
    },

    "G7MASS Technology Services": {
        title: "How Do Technology Services Work?",
        steps: [
            {
                title: "Requirement Analysis",
                text: "Technology professionals understand business needs and technical challenges."
            },
            {
                title: "Solution Planning",
                text: "They select suitable technologies and prepare an implementation plan."
            },
            {
                title: "Implementation",
                text: "Technical teams configure, develop and integrate the required solutions."
            },
            {
                title: "Support & Optimization",
                text: "Systems are monitored, maintained and improved to support business operations."
            }
        ]
    }

};
// BUSINESS DIVISION BENEFITS AND CHALLENGES

const businessBenefitsDetails = {

    "G7MASS AI": {
        advantages: "• Saves time by automating repetitive tasks.\n\n• Analyzes large amounts of data quickly.\n\n• Helps people make informed decisions.\n\n• Supports personalized learning and customer experiences.\n\n• Can improve productivity across different industries.",

        disadvantages: "• AI systems may produce incorrect or misleading information.\n\n• Developing advanced AI systems can be expensive.\n\n• AI depends heavily on the quality of its training data.\n\n• Improper use may create privacy and security risks.\n\n• Excessive dependence on AI can reduce human judgment."
    },

    "G7MASS Software": {
        advantages: "• Automates business operations and daily tasks.\n\n• Helps organizations manage information efficiently.\n\n• Software can be customized for specific requirements.\n\n• Digital applications improve communication and productivity.\n\n• Software products can reach users across different locations.",

        disadvantages: "• Development requires time, planning and technical skills.\n\n• Software may contain bugs and security vulnerabilities.\n\n• Regular updates and maintenance are necessary.\n\n• Complex projects can become expensive.\n\n• Poor planning can lead to performance and usability problems."
    },

    "G7MASS Cloud": {
        advantages: "• Access files and applications from different locations.\n\n• Scale computing resources according to business needs.\n\n• Reduce the need to maintain physical server infrastructure.\n\n• Support collaboration and remote working.\n\n• Cloud services often provide backup and recovery options.",

        disadvantages: "• Requires a reliable internet connection.\n\n• Ongoing subscription costs can increase over time.\n\n• Sensitive data requires strong security controls.\n\n• Service outages may temporarily affect access.\n\n• Moving between cloud providers can be complicated."
    },

    "G7MASS Cyber": {
        advantages: "• Protects sensitive information from unauthorized access.\n\n• Helps prevent malware, phishing and cyberattacks.\n\n• Improves customer and business trust.\n\n• Supports safer online transactions and communication.\n\n• Helps organizations identify security weaknesses.",

        disadvantages: "• Security systems require continuous monitoring.\n\n• Advanced security solutions may be expensive.\n\n• Skilled cybersecurity professionals are required.\n\n• No security system can guarantee complete protection.\n\n• Incorrect security settings may affect normal operations."
    },

    "G7MASS Digital Commerce": {
        advantages: "• Allows businesses to reach customers online.\n\n• Customers can shop at any time and from many locations.\n\n• Digital payments make transactions more convenient.\n\n• Online platforms help businesses display more products.\n\n• Sales data can help understand customer preferences.",

        disadvantages: "• Online businesses face payment fraud and cyber threats.\n\n• Delivery delays can affect customer satisfaction.\n\n• Businesses depend on websites and digital platforms.\n\n• Competition in online markets can be intense.\n\n• Returns, refunds and customer support require proper management."
    },

    "G7MASS Technology Services": {
        advantages: "• Helps businesses solve technical problems.\n\n• Improves productivity through suitable technology solutions.\n\n• Provides access to specialized technical expertise.\n\n• Supports system maintenance and digital transformation.\n\n• Helps organizations use technology more effectively.",

        disadvantages: "• Professional technology services can involve significant costs.\n\n• Implementation may require employee training.\n\n• Businesses may become dependent on external providers.\n\n• Integrating new systems with older technology can be difficult.\n\n• Regular support and maintenance may be necessary."
    }

};
// TOOLS & TECHNOLOGIES FOR EACH BUSINESS DIVISION

const businessToolsDetails = {

    "G7MASS AI": [
        { name: "Python", description: "Programming language for AI and data science." },
        { name: "TensorFlow", description: "Framework for building machine learning models." },
        { name: "PyTorch", description: "Library for deep learning applications." },
        { name: "Scikit-learn", description: "Tools for machine learning algorithms." },
        { name: "Pandas", description: "Library for data analysis and processing." },
        { name: "OpenCV", description: "Technology for computer vision." }
    ],

    "G7MASS Software": [
        { name: "C++", description: "Language for high-performance software." },
        { name: "Java", description: "Language for application development." },
        { name: "JavaScript", description: "Language for interactive web applications." },
        { name: "React", description: "Library for building user interfaces." },
        { name: "Node.js", description: "Runtime for server-side JavaScript." },
        { name: "Git", description: "Tool for source code management." }
    ],

    "G7MASS Cloud": [
        { name: "AWS", description: "Cloud computing platform." },
        { name: "Microsoft Azure", description: "Platform for cloud services." },
        { name: "Google Cloud", description: "Infrastructure for cloud applications." },
        { name: "Docker", description: "Tool for application containerization." },
        { name: "Kubernetes", description: "Platform for container orchestration." },
        { name: "Linux", description: "Operating system used in cloud infrastructure." }
    ],

    "G7MASS Cyber": [
        { name: "Wireshark", description: "Tool for analyzing network traffic." },
        { name: "Nmap", description: "Tool for network discovery and auditing." },
        { name: "Kali Linux", description: "Operating system for security testing." },
        { name: "Metasploit", description: "Framework for authorized security testing." },
        { name: "Burp Suite", description: "Tool for web application security testing." },
        { name: "Python", description: "Language for security automation and scripting." }
    ],

    "G7MASS Digital Commerce": [
        { name: "HTML", description: "Technology for structuring web pages." },
        { name: "CSS", description: "Technology for designing web interfaces." },
        { name: "JavaScript", description: "Language for interactive shopping experiences." },
        { name: "React", description: "Library for building shopping interfaces." },
        { name: "Node.js", description: "Technology for application backends." },
        { name: "MongoDB", description: "Database for storing application data." }
    ],

    "G7MASS Technology Services": [
        { name: "Microsoft 365", description: "Tools for workplace productivity." },
        { name: "AWS", description: "Platform for cloud infrastructure." },
        { name: "Docker", description: "Technology for application deployment." },
        { name: "GitHub", description: "Platform for collaboration and code management." },
        { name: "Jira", description: "Tool for project and task management." },
        { name: "Python", description: "Language for automation and scripting." }
    ]

};
// CAREER OPPORTUNITIES FOR EACH BUSINESS DIVISION

const businessCareersDetails = {

    "G7MASS AI": [
        { name: "AI Engineer", description: "Develop intelligent systems that can perform tasks using artificial intelligence." },
        { name: "Machine Learning Engineer", description: "Build and train machine learning models using data." },
        { name: "Data Scientist", description: "Analyze complex data to discover patterns and useful insights." },
        { name: "NLP Engineer", description: "Develop systems that understand and process human language." },
        { name: "Computer Vision Engineer", description: "Build systems that analyze images and videos." }
    ],

    "G7MASS Software": [
        { name: "Software Developer", description: "Design, develop and maintain software applications." },
        { name: "Frontend Developer", description: "Build interactive and user-friendly website interfaces." },
        { name: "Backend Developer", description: "Develop server-side systems, APIs and application logic." },
        { name: "Full Stack Developer", description: "Work on both frontend and backend development." },
        { name: "Mobile App Developer", description: "Create applications for Android and iOS devices." }
    ],

    "G7MASS Cloud": [
        { name: "Cloud Engineer", description: "Build and manage cloud-based infrastructure and services." },
        { name: "Cloud Architect", description: "Design scalable and reliable cloud solutions." },
        { name: "DevOps Engineer", description: "Automate software development and deployment processes." },
        { name: "Site Reliability Engineer", description: "Improve system reliability, performance and availability." },
        { name: "Cloud Security Engineer", description: "Protect cloud infrastructure, applications and data." }
    ],

    "G7MASS Cyber": [
        { name: "Cybersecurity Analyst", description: "Monitor systems and identify potential security threats." },
        { name: "Penetration Tester", description: "Perform authorized security testing to find vulnerabilities." },
        { name: "Security Engineer", description: "Design and implement systems to protect digital infrastructure." },
        { name: "SOC Analyst", description: "Monitor security alerts and investigate suspicious activities." },
        { name: "Digital Forensics Analyst", description: "Investigate digital evidence during security incidents." }
    ],

    "G7MASS Digital Commerce": [
        { name: "E-commerce Developer", description: "Build and maintain online shopping platforms." },
        { name: "E-commerce Manager", description: "Manage online store operations and business performance." },
        { name: "Digital Marketing Specialist", description: "Promote products and services through digital channels." },
        { name: "Product Manager", description: "Plan product features and coordinate product development." },
        { name: "Payment Systems Developer", description: "Develop secure digital payment and transaction systems." }
    ],

    "G7MASS Technology Services": [
        { name: "IT Support Engineer", description: "Help users resolve technical problems and system issues." },
        { name: "IT Consultant", description: "Recommend technology solutions for business requirements." },
        { name: "Systems Administrator", description: "Manage computer systems, servers and IT infrastructure." },
        { name: "Business Analyst", description: "Understand business requirements and identify suitable solutions." },
        { name: "Technical Project Manager", description: "Coordinate technology projects, teams and delivery timelines." }
    ]

};
// LEARNING ROADMAP FOR EACH BUSINESS DIVISION

const businessRoadmapDetails = {

    "G7MASS AI": [
        { level: "LEVEL 01", title: "Programming Fundamentals", description: "Learn Python, variables, loops, functions and basic programming concepts." },
        { level: "LEVEL 02", title: "Mathematics & Statistics", description: "Understand linear algebra, probability, statistics and basic calculus." },
        { level: "LEVEL 03", title: "Data Analysis", description: "Learn NumPy, Pandas, data cleaning and data visualization." },
        { level: "LEVEL 04", title: "Machine Learning", description: "Explore supervised learning, unsupervised learning and model evaluation." },
        { level: "LEVEL 05", title: "Deep Learning & AI", description: "Study neural networks, NLP, computer vision and deep learning." },
        { level: "LEVEL 06", title: "Real-World AI Projects", description: "Build practical AI applications and deploy your trained models." }
    ],

    "G7MASS Software": [
        { level: "LEVEL 01", title: "Programming Basics", description: "Learn programming fundamentals, problem-solving and data structures." },
        { level: "LEVEL 02", title: "Web Development", description: "Understand HTML, CSS and JavaScript to create websites." },
        { level: "LEVEL 03", title: "Frontend Development", description: "Learn React, responsive design and user interface development." },
        { level: "LEVEL 04", title: "Backend Development", description: "Explore Node.js, Express, APIs and server-side programming." },
        { level: "LEVEL 05", title: "Databases & Testing", description: "Learn MongoDB, SQL, software testing and debugging." },
        { level: "LEVEL 06", title: "Software Projects", description: "Build, test and deploy complete software applications." }
    ],

    "G7MASS Cloud": [
        { level: "LEVEL 01", title: "Computer Fundamentals", description: "Understand operating systems, networking and computer architecture." },
        { level: "LEVEL 02", title: "Linux & Networking", description: "Learn Linux commands, IP addresses, DNS and network protocols." },
        { level: "LEVEL 03", title: "Cloud Fundamentals", description: "Understand cloud computing, virtualization and cloud service models." },
        { level: "LEVEL 04", title: "Cloud Platforms", description: "Explore AWS, Microsoft Azure or Google Cloud." },
        { level: "LEVEL 05", title: "DevOps & Containers", description: "Learn Docker, Kubernetes and CI/CD automation." },
        { level: "LEVEL 06", title: "Cloud Deployment", description: "Deploy scalable applications and manage cloud infrastructure." }
    ],

    "G7MASS Cyber": [
        { level: "LEVEL 01", title: "Computer Fundamentals", description: "Understand operating systems, hardware and basic computer security." },
        { level: "LEVEL 02", title: "Networking Fundamentals", description: "Learn TCP/IP, DNS, HTTP, ports and network communication." },
        { level: "LEVEL 03", title: "Linux & Security Basics", description: "Explore Linux, security principles and common cyber threats." },
        { level: "LEVEL 04", title: "Security Tools", description: "Learn Wireshark, Nmap and other tools in authorized lab environments." },
        { level: "LEVEL 05", title: "Security Testing", description: "Study vulnerability assessment, web security and ethical hacking." },
        { level: "LEVEL 06", title: "Practical Security Projects", description: "Build defensive security projects and practice incident response." }
    ],

    "G7MASS Digital Commerce": [
        { level: "LEVEL 01", title: "Digital Business Basics", description: "Understand online business models and digital commerce fundamentals." },
        { level: "LEVEL 02", title: "Web Development", description: "Learn HTML, CSS and JavaScript for online shopping websites." },
        { level: "LEVEL 03", title: "E-commerce Platforms", description: "Explore online stores, product catalogs and shopping cart systems." },
        { level: "LEVEL 04", title: "Payments & Security", description: "Understand payment gateways, transactions and customer data protection." },
        { level: "LEVEL 05", title: "Digital Marketing", description: "Learn SEO, social media marketing and online customer engagement." },
        { level: "LEVEL 06", title: "E-commerce Projects", description: "Build and optimize a complete online shopping experience." }
    ],

    "G7MASS Technology Services": [
        { level: "LEVEL 01", title: "IT Fundamentals", description: "Understand computer systems, operating systems and technical support." },
        { level: "LEVEL 02", title: "Networking & Systems", description: "Learn networking, server management and system administration." },
        { level: "LEVEL 03", title: "Programming & Automation", description: "Explore Python scripting and basic IT automation." },
        { level: "LEVEL 04", title: "Enterprise Technologies", description: "Understand cloud platforms, databases and business software." },
        { level: "LEVEL 05", title: "Project Management", description: "Learn requirement analysis, documentation and project coordination." },
        { level: "LEVEL 06", title: "Practical IT Solutions", description: "Build and implement technology solutions for real-world scenarios." }
    ]

};

// Open popup when a business card is clicked
document.querySelectorAll(".tech-card").forEach(card => {

    card.style.cursor = "pointer";
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");

  function openBusinessDetails() {

    const title = card.querySelector("h3").textContent.trim();
    const description = businessDetails[title];

    if (!description) return;

    // Get learning content
    const learning = businessLearningDetails[title];

    if (!learning) return;

    // Update popup information
    businessModalTitle.textContent = title;
    businessModalDescription.textContent = description;

    businessModal.querySelector("#learningCategory").textContent =
        "G7MASS BUSINESS LEARNING CENTER";

    document.getElementById("learningMeaning").textContent =
        learning.meaning;

    document.getElementById("learningAdvantages").textContent =
        learning.advantages;

    document.getElementById("learningApplications").textContent =
        learning.applications;

    document.getElementById("learningAudience").textContent =
        learning.audience;
        // Open popup
businessModal.style.display = "flex";
document.body.style.overflow = "hidden";

closeBusinessModal.focus();

}


// Click event
card.addEventListener("click", openBusinessDetails);

// Keyboard event
card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openBusinessDetails();
    }
});

});

   // Open popup when a business card is clicked

document.querySelectorAll(".tech-card").forEach(card => {

    card.style.cursor = "pointer";
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");

    function openBusinessDetails() {

        const title = card.querySelector("h3").textContent.trim();

        const description = businessDetails[title];

        if (!description) return;

        const learning = businessLearningDetails[title];

        if (!learning) return;
// Get division-specific introduction

const introduction = businessIntroductionDetails[title];

if (!introduction) return;

// Update introduction content

document.getElementById("learningIntroTitle").textContent =
    introduction.title;

document.getElementById("learningIntroText").textContent =
    introduction.intro;
    // Update division-specific working details

const working = businessWorkingDetails[title];

if (!working) return;

document.getElementById("workingTitle").textContent =
    working.title;

working.steps.forEach((step, index) => {

    const number = index + 1;

    document.getElementById("workingStepTitle" + number).textContent =
        step.title;

    document.getElementById("workingStepText" + number).textContent =
        step.text;

});
// UPDATE ADVANTAGES AND CHALLENGES

const benefits = businessBenefitsDetails[title];

if (!benefits) return;

document.getElementById("learningAdvantages").textContent =
    benefits.advantages;

document.getElementById("learningDisadvantages").textContent =
    benefits.disadvantages;
    // UPDATE TOOLS & TECHNOLOGIES

const tools = businessToolsDetails[title];

if (!tools) return;

const toolsGrid = document.getElementById("learningToolsGrid");

toolsGrid.innerHTML = "";

tools.forEach(tool => {

    const toolCard = document.createElement("div");

    toolCard.className = "tool-card";

    const toolName = document.createElement("h3");
    toolName.textContent = tool.name;

    const toolDescription = document.createElement("p");
    toolDescription.textContent = tool.description;

    toolCard.appendChild(toolName);
    toolCard.appendChild(toolDescription);

    toolsGrid.appendChild(toolCard);


});
// Tools loop ends here


// UPDATE CAREER OPPORTUNITIES

const careers = businessCareersDetails[title];

if (!careers) return;

const careersGrid = document.getElementById("learningCareersGrid");

careersGrid.innerHTML = "";

careers.forEach(career => {

    const careerCard = document.createElement("div");

    careerCard.className = "career-card";

    const careerName = document.createElement("h3");
    careerName.textContent = career.name;

    const careerDescription = document.createElement("p");
    careerDescription.textContent = career.description;

    careerCard.appendChild(careerName);
    careerCard.appendChild(careerDescription);

    careersGrid.appendChild(careerCard);

});
// UPDATE LEARNING ROADMAP

const roadmap = businessRoadmapDetails[title];
console.log("Selected Division:", title);
console.log("Selected Roadmap:", roadmap);
console.log("Roadmap Titles:", roadmap.map(step => step.title));

if (!roadmap) return;

const roadmapGrid = document.getElementById("learningRoadmapGrid");

roadmapGrid.innerHTML = "";

roadmap.forEach(step => {

    const roadmapCard = document.createElement("div");

    roadmapCard.className = "roadmap-step";

    const level = document.createElement("span");
    level.className = "roadmap-level";
    level.textContent = step.level;

    const title = document.createElement("h3");
    title.textContent = step.title;

    const description = document.createElement("p");
    description.textContent = step.description;

    roadmapCard.appendChild(level);
    roadmapCard.appendChild(title);
    roadmapCard.appendChild(description);

    roadmapGrid.appendChild(roadmapCard);

});

// Update modal business title and description

businessModalTitle.textContent = title;
businessModalDescription.textContent = description;

businessModal.querySelector("#learningCategory").textContent =
    "G7MASS BUSINESS LEARNING CENTER";

document.getElementById("learningMeaning").textContent =
    learning.meaning;

document.getElementById("learningApplications").textContent =
    learning.applications;

document.getElementById("learningAudience").textContent =
    learning.audience;

businessModal.style.display = "flex";
document.body.style.overflow = "hidden";

closeBusinessModal.focus();

    }

    // Mouse click

    card.addEventListener("click", openBusinessDetails);

    // Keyboard support

    card.addEventListener("keydown", event => {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();

            openBusinessDetails();

        }

    });

});

// Close popup
function closeBusinessPopup() {
    businessModal.style.display = "none";
    document.body.style.overflow = "";
}

closeBusinessModal.addEventListener("click", closeBusinessPopup);

// Close when clicking outside popup
businessModal.addEventListener("click", event => {
    if (event.target === businessModal) {
        closeBusinessPopup();
    }
});

// Close using Escape key
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && businessModal.style.display === "flex") {
        closeBusinessPopup();
    }
});

// Contact button
businessModalContact.addEventListener("click", () => {
    closeBusinessPopup();

    document.getElementById("contact").scrollIntoView({
        behavior: "smooth"
    });
});
// G7MASS SOLUTIONS INTERACTION

const solutionDetails = {
    "Enterprise AI Solutions":
        "Harness artificial intelligence and machine learning to improve business intelligence, decision-making and operational efficiency.",

    "Business Automation":
        "Streamline repetitive workflows and simplify business operations through intelligent automation technologies.",

    "Cloud Solutions":
        "Explore scalable cloud infrastructure, modern computing platforms and flexible digital environments.",

    "Cybersecurity Solutions":
        "Strengthen digital security through secure systems, data protection and modern cybersecurity practices.",

    "Digital Transformation":
        "Modernize business processes with innovative technologies and digital transformation strategies.",

    "Data Analytics":
        "Transform business data into meaningful insights through data analysis, visualization and intelligent reporting. Help businesses understand trends, improve decisions and identify growth opportunities."
};
const solutionCards = document.querySelectorAll(
    ".solutions .service-card"
);

solutionCards.forEach(card => {

    card.style.cursor = "pointer";
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");

    function openSolutionDetails() {

        const title = card.querySelector("h3").textContent.trim();
        const description = solutionDetails[title];

        if (!description) return;

        businessModal.querySelector(".section-label").textContent =
            "G7MASS SOLUTIONS";

        businessModalTitle.textContent = title;
        businessModalDescription.textContent = description;

        businessModal.style.display = "flex";
        document.body.style.overflow = "hidden";

        closeBusinessModal.focus();
    }

    card.addEventListener("click", openSolutionDetails);

    card.addEventListener("keydown", event => {

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openSolutionDetails();
        }

    });

});

// G7MASS INNOVATION INTERACTION

const innovationDetails = {
    "Artificial Intelligence":
        "G7MASS is exploring Artificial Intelligence, Machine Learning, intelligent automation and next-generation AI applications.",

    "Emerging Technologies":
        "We are exploring emerging technologies, modern computing systems and new possibilities that could transform industries.",

    "Product Innovation":
        "We are developing concepts for useful digital products, innovative applications and technology-driven solutions."
};

const innovationCards = document.querySelectorAll(
    '#innovation .project-card'
);

innovationCards.forEach(card => {

    card.style.cursor = "pointer";
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");

    function openInnovationDetails() {

        const title = card.querySelector("h3").textContent.trim();
        const description = innovationDetails[title];

        if (!description) return;

        businessModal.querySelector(".section-label").textContent =
            "G7MASS INNOVATION";

        businessModalTitle.textContent = title;
        businessModalDescription.textContent = description;

        businessModal.style.display = "flex";
        document.body.style.overflow = "hidden";

        closeBusinessModal.focus();
    }

    card.addEventListener("click", openInnovationDetails);

    card.addEventListener("keydown", event => {

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openInnovationDetails();
        }

    });

});
// G7MASS PROJECT DETAILS

const projectDetails = {
    "Student Performance Analysis": {
        description: "A Python-based data analysis project exploring student marks, academic performance, attendance patterns and meaningful educational insights.",
        technologies: "Python, Pandas, Data Visualization"
    },

    "AI Innovation Lab": {
        description: "An exploration space for AI concepts, machine learning experiments and intelligent solutions to real-world challenges.",
        technologies: "Artificial Intelligence, Machine Learning, Python"
    }
};

document.querySelectorAll(".project-detail-link").forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const card = link.closest(".project-card");
        const title = card.querySelector("h3").textContent.trim();

        const project = projectDetails[title];

        if (!project) return;

        businessModal.querySelector(".section-label").textContent =
            "G7MASS PROJECT DETAILS";

        businessModalTitle.textContent = title;

        businessModalDescription.textContent =
            project.description + " Technologies: " + project.technologies;

        businessModal.style.display = "flex";
        document.body.style.overflow = "hidden";

        closeBusinessModal.focus();

    });

});
// G7MASS CAREERS INTERACTION

const careerDetails = {
    "Life at G7MASS":
        "Our vision is to build a collaborative environment where creativity, learning and innovation help people grow.",

    "Technology Opportunities":
        "G7MASS aims to explore future opportunities in Artificial Intelligence, Software Engineering, Cloud Computing and Cybersecurity. Opportunities are not currently announced.",

    "Students & Internships":
        "We plan to support students through practical learning, technology projects and internship opportunities. Internship programmes are currently planned, not open for applications."
};

const careerCards = document.querySelectorAll(
    "#careers .project-card"
);

careerCards.forEach(card => {

    card.style.cursor = "pointer";
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");

    function openCareerDetails() {

        const title = card.querySelector("h3").textContent.trim();
        const description = careerDetails[title];

        if (!description) return;

        businessModal.querySelector(".section-label").textContent =
            "CAREERS AT G7MASS";

        businessModalTitle.textContent = title;
        businessModalDescription.textContent = description;

        businessModal.style.display = "flex";
        document.body.style.overflow = "hidden";

        closeBusinessModal.focus();
    }

    card.addEventListener("click", openCareerDetails);

    card.addEventListener("keydown", event => {

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openCareerDetails();
        }

    });

});

// G7MASS SERVICES INTERACTION

const serviceDetails = {
    "AI & Machine Learning":
        "Explore Artificial Intelligence, Machine Learning and intelligent automation that can support smarter decisions and solve real-world problems.",

    "Software Development":
        "Discover modern software development concepts, web applications and scalable digital products designed around user needs.",

    "Cloud Solutions":
        "Explore cloud computing, cloud infrastructure, deployment and scalable digital platforms.",

    "Cybersecurity":
        "Learn about cybersecurity concepts, digital protection, data security and safer online experiences.",

    "Data Analytics":
        "Discover data analysis, visualization and meaningful insights that can help organizations make informed decisions.",

    "IT Consulting":
        "Explore technology strategies, digital transformation and ways modern IT solutions can support business growth."
};

const serviceCards = document.querySelectorAll(
    "#services .service-card"
);

serviceCards.forEach(card => {

    card.style.cursor = "pointer";
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");

    function openServiceDetails() {

        const title = card.querySelector("h3").textContent.trim();
        const description = serviceDetails[title];

        if (!description) return;

        businessModal.querySelector(".section-label").textContent =
            "G7MASS SERVICES";

        businessModalTitle.textContent = title;
        businessModalDescription.textContent = description;

        businessModal.style.display = "flex";
        document.body.style.overflow = "hidden";

        closeBusinessModal.focus();
    }

    card.addEventListener("click", openServiceDetails);

    card.addEventListener("keydown", event => {

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openServiceDetails();
        }

    });

});

// DYNAMIC NAVBAR AUTHENTICATION

document.addEventListener("DOMContentLoaded", function () {

    const navLogin = document.getElementById("navLogin");
    const navRegister = document.getElementById("navRegister");
    const navMenu = document.getElementById("navMenu");

    const token = localStorage.getItem("g7massUserToken");

    if (token && navLogin && navRegister && navMenu) {

        // Hide Login and Register
        navLogin.style.display = "none";
        navRegister.style.display = "none";

        // Create Welcome message
        const userData = JSON.parse(
            localStorage.getItem("g7massUser") || "{}"
        );

        const welcome = document.createElement("span");
        welcome.textContent = `Welcome, ${userData.name || "User"}`;
        welcome.className = "nav-welcome";

        // Create Logout button
        const logoutBtn = document.createElement("button");
        logoutBtn.textContent = "Logout";
        logoutBtn.className = "nav-logout";

        logoutBtn.addEventListener("click", function () {

            localStorage.removeItem("g7massUserToken");
            localStorage.removeItem("g7massUser");

            window.location.reload();

        });

        navMenu.appendChild(welcome);
        navMenu.appendChild(logoutBtn);

    }

});
/* =====================================
   G7MASS CORPORATE SOLUTIONS MODAL
===================================== */

(() => {

    const modal = document.getElementById("solutionModal");
    const closeBtn = document.getElementById("closeSolutionModal");

    const title = document.getElementById("solutionModalTitle");
    const description = document.getElementById("solutionModalDescription");

    const capabilities = document.getElementById("solutionModalCapabilities");
    const benefits = document.getElementById("solutionModalBenefits");
    const applications = document.getElementById("solutionModalApplications");
    const technologies = document.getElementById("solutionModalTechnologies");

    const contactBtn = document.getElementById("solutionModalContact");

    if (!modal || !closeBtn) {
        console.error("G7MASS Solutions Modal elements not found.");
        return;
    }

    // SOLUTION DETAILS

    const solutionDetails = {

        ai: {
            title: "Enterprise AI Solutions",

            description:
                "Transform business operations with intelligent AI systems, machine learning and advanced automation designed to improve efficiency and decision-making.",

            capabilities: [
                "Custom AI application development",
                "Machine Learning and predictive models",
                "Natural Language Processing",
                "Intelligent AI-powered automation"
            ],

            benefits: [
                "Faster and smarter decision-making",
                "Reduced operational costs",
                "Improved business productivity",
                "Data-driven business growth"
            ],

            applications: [
                "AI-powered customer support",
                "Business prediction systems",
                "Intelligent recommendation engines",
                "Automated data analysis"
            ],

            technologies:
                "Python, Machine Learning, Deep Learning, TensorFlow, APIs and Generative AI."
        },

        automation: {
            title: "Business Automation",

            description:
                "Simplify repetitive business processes through intelligent automation systems that reduce manual work and improve operational accuracy.",

            capabilities: [
                "Workflow automation",
                "Automated business reporting",
                "Process optimization",
                "System integration"
            ],

            benefits: [
                "Less manual effort",
                "Higher operational efficiency",
                "Reduced human errors",
                "Faster business processes"
            ],

            applications: [
                "Automated customer management",
                "Invoice and document processing",
                "Employee workflow systems",
                "Automated business notifications"
            ],

            technologies:
                "Python, JavaScript, Node.js, APIs, Databases and Automation Frameworks."
        },

        cloud: {
            title: "Cloud Solutions",

            description:
                "Build scalable and reliable digital infrastructure using modern cloud technologies to support business applications and growing digital operations.",

            capabilities: [
                "Cloud application development",
                "Cloud infrastructure management",
                "Data storage and backup",
                "Application deployment and scaling"
            ],

            benefits: [
                "Flexible infrastructure",
                "Improved scalability",
                "Better accessibility",
                "Reliable data management"
            ],

            applications: [
                "Cloud-based business platforms",
                "Online application hosting",
                "Cloud data storage",
                "Scalable enterprise systems"
            ],

            technologies:
                "Cloud Computing, AWS, Microsoft Azure, Google Cloud, Docker and APIs."
        },

        cybersecurity: {
            title: "Cybersecurity Solutions",

            description:
                "Protect digital assets, applications and business information through modern security practices and reliable cybersecurity solutions.",

            capabilities: [
                "Application security",
                "Security monitoring",
                "Vulnerability assessment",
                "Data protection strategies"
            ],

            benefits: [
                "Stronger digital security",
                "Protection of sensitive information",
                "Reduced security risks",
                "Improved system reliability"
            ],

            applications: [
                "Secure business applications",
                "User authentication systems",
                "Access control management",
                "Security monitoring platforms"
            ],

            technologies:
                "Encryption, Authentication, Network Security, Secure APIs and Security Testing."
        },

        digital: {
            title: "Digital Transformation",

            description:
                "Modernize business operations by integrating digital technologies, intelligent platforms and innovative software solutions.",

            capabilities: [
                "Digital strategy development",
                "Legacy system modernization",
                "Business process digitization",
                "Digital platform development"
            ],

            benefits: [
                "Modern business operations",
                "Improved customer experience",
                "Better organizational efficiency",
                "Increased digital capabilities"
            ],

            applications: [
                "Digital business platforms",
                "Online service management",
                "Enterprise software modernization",
                "Integrated business systems"
            ],

            technologies:
                "Modern Web Technologies, Cloud Computing, APIs, AI and Enterprise Software."
        },

        analytics: {
            title: "Data Analytics",

            description:
                "Convert business data into meaningful insights using advanced analytics, visualization and data-driven decision-making systems.",

            capabilities: [
                "Data collection and processing",
                "Business intelligence",
                "Data visualization",
                "Predictive data analysis"
            ],

            benefits: [
                "Better business insights",
                "Improved decision-making",
                "Identification of business trends",
                "Performance monitoring"
            ],

            applications: [
                "Business performance dashboards",
                "Sales and revenue analysis",
                "Customer behavior analysis",
                "Inventory and demand analysis"
            ],

            technologies:
                "Python, Pandas, NumPy, SQL, Power BI and Data Visualization."
        }

    };


    // POPULATE MODAL LISTS

    function populateList(element, items) {

        element.replaceChildren();

        items.forEach(item => {

            const li = document.createElement("li");

            li.textContent = item;

            element.appendChild(li);

        });

    }


    // OPEN MODAL

    let previousCard = null;

    function openSolutionModal(card) {

        const key = card.dataset.solution;

        const data = solutionDetails[key];

        if (!data) {
            console.error("Solution details not found:", key);
            return;
        }

        previousCard = card;

        title.textContent = data.title;

        description.textContent = data.description;

        populateList(capabilities, data.capabilities);

        populateList(benefits, data.benefits);

        populateList(applications, data.applications);

        technologies.textContent = data.technologies;

        modal.style.display = "flex";

        modal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        closeBtn.focus();

    }


    // CLOSE MODAL

    function closeSolutionModal() {

        modal.style.display = "none";

        modal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        if (previousCard) {
            previousCard.focus();
        }

    }


    // CONNECT ALL SIX SOLUTION CARDS

    document.querySelectorAll("#solutions .solution-card").forEach(card => {

        card.setAttribute("tabindex", "0");

        card.setAttribute("role", "button");

        card.setAttribute("aria-haspopup", "dialog");

        card.addEventListener("click", () => {

            openSolutionModal(card);

        });

        // Keyboard accessibility

        card.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                openSolutionModal(card);

            }

        });

    });


    // CLOSE BUTTON

    closeBtn.addEventListener("click", closeSolutionModal);


    // CLOSE WHEN CLICKING OUTSIDE MODAL CONTENT

    modal.addEventListener("click", event => {

        if (event.target === modal) {

            closeSolutionModal();

        }

    });


    // CLOSE WITH ESCAPE KEY

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            modal.style.display === "flex"
        ) {

            closeSolutionModal();

        }

    });

    // CLOSE MODAL BEFORE CONTACT NAVIGATION

    contactBtn.addEventListener("click", closeSolutionModal);


})();