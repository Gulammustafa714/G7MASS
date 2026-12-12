// ==============================
// G7MASS AI - CHAT INTERACTIONS
// REAL GEMINI API INTEGRATION
// ==============================

const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
// AUTO RESIZE CHAT INPUT
function autoResizeInput() {
    userInput.style.height = "auto";

    const maxHeight = 180;
    const newHeight = Math.min(userInput.scrollHeight, maxHeight);

    userInput.style.height = newHeight + "px";
    userInput.style.overflowY =
        userInput.scrollHeight > maxHeight ? "auto" : "hidden";
}

userInput.addEventListener("input", autoResizeInput);
const chatMessages = document.getElementById("chatMessages");
const welcomeScreen = document.getElementById("welcomeScreen");

const newChatBtn = document.getElementById("newChatBtn");
const clearChatBtn = document.getElementById("clearChatBtn");
const sendBtn = document.getElementById("sendBtn");

// BACKEND API URL

const AI_API_URL = "https://g7mass-backend.onrender.com/api/ai/chat";
const IMAGE_API_URL = "https://g7mass-backend.onrender.com/api/ai/generate-image";

// CONVERSATION MEMORY

let conversationHistory = [];
// CHAT HISTORY STORAGE

let savedChats = JSON.parse(
    localStorage.getItem("g7massChats") || "[]"
);

let currentChatId = null;
// SAVE CHAT HISTORY

function saveChats() {

    if (!currentChatId || conversationHistory.length === 0) {
        return;
    }

    const existingChatIndex = savedChats.findIndex(
        chat => chat.id === currentChatId
    );

    const chatData = {
        id: currentChatId,
        title: conversationHistory[0].text.substring(0, 35),
        messages: conversationHistory,
        updatedAt: new Date().toISOString()
    };

    if (existingChatIndex !== -1) {
        savedChats[existingChatIndex] = chatData;
    } else {
        savedChats.unshift(chatData);
    }

    localStorage.setItem("g7massChats", JSON.stringify(savedChats));
    renderChatHistory();
}
// DISPLAY PREMIUM CHAT HISTORY

function renderChatHistory() {

    const chatHistoryList = document.getElementById("chatHistoryList");

    if (!chatHistoryList) return;

    chatHistoryList.innerHTML = "";

    if (savedChats.length === 0) {
        chatHistoryList.innerHTML =
            '<p class="empty-history">No previous chats</p>';
        return;
    }

    savedChats.forEach((chat) => {

        const chatItem = document.createElement("div");
        chatItem.className = "chat-history-item";

        if (chat.id === currentChatId) {
            chatItem.classList.add("active");
        }

        // CHAT TITLE
        const chatTitle = document.createElement("span");

        chatTitle.className = "chat-history-title";

        chatTitle.textContent = (chat.title || "New Chat")
            .replace(/\s+/g, " ")
            .trim()
            .substring(0, 35);

        chatTitle.title = chat.title || "New Chat";

        // ACTION BUTTONS
        const chatActions = document.createElement("div");
        chatActions.className = "chat-history-actions";

        // EDIT BUTTON
        const renameButton = document.createElement("button");

        renameButton.type = "button";
        renameButton.className = "rename-chat-btn";
        renameButton.title = "Rename conversation";
        renameButton.setAttribute("aria-label", "Rename conversation");

        renameButton.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="1.8"
                 stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 20h9"/>
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>
            </svg>
        `;

        renameButton.addEventListener("click", (event) => {

            event.stopPropagation();

            const newTitle = prompt(
                "Enter a new conversation name:",
                chat.title
            );

            if (!newTitle || !newTitle.trim()) return;

            chat.title = newTitle.trim().substring(0, 50);

            localStorage.setItem(
                "g7massChats",
                JSON.stringify(savedChats)
            );

            renderChatHistory();
        });

        // DELETE BUTTON
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-chat-btn";
        deleteButton.title = "Delete conversation";
        deleteButton.setAttribute("aria-label", "Delete conversation");

        deleteButton.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="1.8"
                 stroke-linecap="round">
                <path d="M18 6 6 18"/>
                <path d="m6 6 12 12"/>
            </svg>
        `;

        deleteButton.addEventListener("click", (event) => {

            event.stopPropagation();

            if (!confirm("Are you sure you want to delete this conversation?")) {
                return;
            }

            savedChats = savedChats.filter(
                item => item.id !== chat.id
            );

            localStorage.setItem(
                "g7massChats",
                JSON.stringify(savedChats)
            );

            if (currentChatId === chat.id) {

                currentChatId = null;
                conversationHistory = [];

                chatMessages.innerHTML = "";
                welcomeScreen.style.display = "block";
            }

            renderChatHistory();
        });

        // APPEND ELEMENTS
        chatActions.appendChild(renameButton);
        chatActions.appendChild(deleteButton);

        chatItem.appendChild(chatTitle);
        chatItem.appendChild(chatActions);

        // OPEN CHAT
        chatItem.addEventListener("click", () => {

            currentChatId = chat.id;

            renderChatHistory();

            conversationHistory = [...chat.messages];

            chatMessages.innerHTML = "";

            welcomeScreen.style.display = "none";

            conversationHistory.forEach((item) => {

                const sender = item.role === "user"
                    ? "user-message"
                    : "ai-message";

                displayMessage(item.text, sender);
            });
        });

        chatHistoryList.appendChild(chatItem);

    });
}
// DISPLAY CHAT MESSAGE

function displayMessage(message, sender) {

    const messageElement = document.createElement("div");

    messageElement.className = `chat-message ${sender}`;

    const messageText = document.createElement("div");

    messageText.className = "message-content";

    // Convert Markdown into safe HTML

    if (typeof marked !== "undefined" && typeof DOMPurify !== "undefined") {

      const formattedHTML = marked.parse(message);

messageText.innerHTML = DOMPurify.sanitize(formattedHTML);

// APPLY SYNTAX HIGHLIGHTING
if (typeof hljs !== "undefined") {
    messageText.querySelectorAll("pre code").forEach((block) => {
        hljs.highlightElement(block);
    });
}
    } else {
          messageText.textContent = message;
    }
// ADD COPY BUTTON TO CODE BLOCKS

messageText.querySelectorAll("pre").forEach((pre) => {
    const code = pre.querySelector("code");
    if (!code) return;
    const copyButton = document.createElement("button");
    copyButton.className = "copy-code-btn";
    copyButton.textContent = "Copy";
    copyButton.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(code.textContent);
            copyButton.textContent = "Copied!";
            setTimeout(() => {
                copyButton.textContent = "Copy";
            }, 2000);

        } catch (error) {
            console.error("Copy failed:", error);
            copyButton.textContent = "Failed";
        }
    });
    pre.appendChild(copyButton);
});
   messageElement.appendChild(messageText);

// ADD SPEAK AGAIN BUTTON TO AI MESSAGES
if (sender === "ai-message") {
    const speakButton = document.createElement("button");
    speakButton.className = "speak-again-btn";
  speakButton.textContent = "🔊 Listen";
    speakButton.title = "Listen to this response again";
   speakButton.addEventListener("click", () => {
    speakAIResponse(message, speakButton);
});
    messageElement.appendChild(speakButton);
    messageElement.appendChild(speakButton);

// ADD VOICE ANIMATION INDICATOR

const soundWave = document.createElement("div");
soundWave.className = "voice-wave";
soundWave.innerHTML = `
    <span></span>
    <span></span>
    <span></span>
    <span></span>
    <span></span>
`;

messageElement.appendChild(soundWave);
}
    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// SEND MESSAGE TO GEMINI AI

async function sendMessage(message, history = []) {
    // CREATE CHAT ID

if (!currentChatId) {
    currentChatId = crypto.randomUUID();
}
    try {
        if (sendBtn) {
            sendBtn.disabled = true;
        }

        userInput.disabled = true;
        displayMessage("Thinking...", "ai-message");
        const loadingMessage = chatMessages.lastElementChild;
        const response = await fetch(AI_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },

          body: JSON.stringify({
    message: message,
    history: conversationHistory
})
        });
        const data = await response.json();

        // REMOVE LOADING MESSAGE
        if (loadingMessage) {
            loadingMessage.remove();
        }

        // HANDLE API ERRORS
        if (!response.ok || data.status !== "success") {

            throw new Error(
                data.message || "Unable to generate a response."
            );

        }
     // DISPLAY REAL AI RESPONSE
const aiReply = data.reply || "I could not generate a response.";

displayMessage(aiReply, "ai-message");

// SAVE CONVERSATION HISTORY

conversationHistory.push(
    {
        role: "user",
        text: message
    },
    {
        role: "model",
        text: aiReply
    }
);


// KEEP ONLY LAST 20 MESSAGES

conversationHistory = conversationHistory.slice(-20);

// SAVE CURRENT CONVERSATION

saveChats();
    }
    catch (error) {
        console.error("G7MASS AI Frontend Error:", error);

        const loadingMessage = chatMessages.lastElementChild;

        if (
            loadingMessage &&
            loadingMessage.querySelector("p")?.textContent === "Thinking..."
        ) {
            loadingMessage.remove();
        }

        displayMessage(
            "Sorry, G7MASS AI is temporarily unavailable. Please try again.",
            "ai-message"
        );

    } finally {

        userInput.disabled = false;

        if (sendBtn) {
            sendBtn.disabled = false;
        }

        userInput.focus();

    }

}
// G7MASS AI IMAGE GENERATION

async function generateImage(prompt) {

    const loading = document.createElement("div");
    loading.className = "chat-message ai-message";
    loading.textContent = "🎨 G7MASS AI is generating your image...";

    chatMessages.appendChild(loading);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {

        const response = await fetch(IMAGE_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ prompt })
        });

        const data = await response.json();

        loading.remove();

        if (!response.ok || data.status !== "success") {
            throw new Error(data.message || "Image generation failed.");
        }

        const imageContainer = document.createElement("div");
        imageContainer.className = "chat-message ai-message";

        const image = document.createElement("img");

        image.src = `data:${data.image.mimeType};base64,${data.image.base64}`;
        image.alt = prompt;
        image.style.maxWidth = "100%";
        image.style.borderRadius = "12px";
        image.style.marginTop = "10px";

        imageContainer.appendChild(image);
        chatMessages.appendChild(imageContainer);

        chatMessages.scrollTop = chatMessages.scrollHeight;

    } catch (error) {

        loading.remove();

        console.error("Image Generation Error:", error);

        displayMessage(
            error.message || "Unable to generate image.",
            "ai-message"
        );

    }
}
// CHAT FORM SUBMISSION

chatForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const message = userInput.value.trim();

    if (!message) return;
    // IMAGE GENERATION COMMAND
if (message.toLowerCase().startsWith("/image ")) {

    const prompt = message.substring(7).trim();

    if (!prompt) {
        displayMessage("Please enter an image description.", "ai-message");
        return;
    }

    welcomeScreen.style.display = "none";

    displayMessage("🎨 Generate image: " + prompt, "user-message");

    userInput.value = "";
    autoResizeInput();

    generateImage(prompt);

    return;
}

    welcomeScreen.style.display = "none";

    displayMessage(message, "user-message");

    userInput.value = "";
    autoResizeInput();

    sendMessage(message);

});


// NEW CHAT

function startNewChat() {
    conversationHistory = [];
    currentChatId = null;

    chatMessages.innerHTML = "";

    userInput.value = "";

    welcomeScreen.style.display = "block";

}

newChatBtn.addEventListener("click", startNewChat);

clearChatBtn.addEventListener("click", startNewChat);


// SUGGESTED PROMPTS

document.querySelectorAll(".suggestion-card").forEach(card => {

    card.addEventListener("click", () => {

        const heading = card.querySelector("h3").textContent;

        userInput.value = heading;

        userInput.focus();

    });

});
// LOAD SAVED CHATS WHEN PAGE OPENS

renderChatHistory();

// ===============================
// NATURAL FEMALE AI VOICE
// ===============================
// TRACK CURRENTLY PLAYING VOICE BUTTON

let activeSpeakButton = null;
// CLEAN MARKDOWN BEFORE SPEAKING

function cleanTextForSpeech(text) {

    return text
        .replace(/```[\s\S]*?```/g, " Code block omitted. ")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/__(.*?)__/g, "$1")
        .replace(/_(.*?)_/g, "$1")
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/^\s*[-*+]\s+/gm, "")
        .replace(/^\s*\d+\.\s+/gm, "")
        .replace(/^\s*>\s?/gm, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*#_~]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}
// LISTEN / STOP AI RESPONSE

function speakAIResponse(message, button) {

    const soundWave = button.nextElementSibling;
    // STOP CURRENT RESPONSE
    if (activeSpeakButton === button && window.speechSynthesis.speaking) {

        window.speechSynthesis.cancel();
        button.textContent = "🔊 Listen";
        button.title = "Listen to this response";
        soundWave.classList.remove("active");
        activeSpeakButton = null;
        return;
    }
    // STOP PREVIOUS RESPONSE
    if (window.speechSynthesis.speaking) {

        window.speechSynthesis.cancel();

        if (activeSpeakButton) {

            activeSpeakButton.textContent = "🔊 Listen";
            activeSpeakButton.title = "Listen to this response";

            activeSpeakButton.nextElementSibling.classList.remove("active");
        }
        activeSpeakButton = null;
    }
   const speech = new SpeechSynthesisUtterance(cleanTextForSpeech(message));
    const voices = window.speechSynthesis.getVoices();

    const selectedVoice = voices.find(voice =>
        voice.name.includes("Neerja Online (Natural)")
    );

    if (selectedVoice) {
        speech.voice = selectedVoice;
    }

    speech.lang = "en-IN";
    speech.rate = 0.95;
    speech.pitch = 1;
    speech.volume = 1;
    activeSpeakButton = button;
    button.textContent = "⏹ Stop";
    button.title = "Stop listening";
    soundWave.classList.add("active");
    speech.onend = () => {
        if (activeSpeakButton === button) {

            button.textContent = "🔊 Listen";
            button.title = "Listen to this response";

            soundWave.classList.remove("active");
            activeSpeakButton = null;
        }
    };

    speech.onerror = () => {

        if (activeSpeakButton === button) {

            button.textContent = "🔊 Listen";
            button.title = "Listen to this response";

            soundWave.classList.remove("active");
            activeSpeakButton = null;
        }
    };

    window.speechSynthesis.speak(speech);
}

// CHECK AVAILABLE BROWSER VOICES

function showAvailableVoices() {

    const voices = window.speechSynthesis.getVoices();

    console.table(
        voices.map(voice => ({
            name: voice.name,
            language: voice.lang,
            default: voice.default
        }))
    );

}

window.speechSynthesis.onvoiceschanged = showAvailableVoices;

showAvailableVoices();