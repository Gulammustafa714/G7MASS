const express = require("express");
const router = express.Router();
const { rateLimit } = require("express-rate-limit");
const { GoogleGenAI } = require("@google/genai");

// Connect to Gemini
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// G7MASS AI Model
const MODEL_NAME = "gemini-3.5-flash-lite";
// AI Chat Rate Limit: 10 requests per 15 minutes
const chatRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many AI requests. Please try again after 15 minutes."
    }
});

// Image Generation Rate Limit: 3 requests per 15 minutes
const imageRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 3,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Image generation limit reached. Please try again after 15 minutes."
    }
});

// TEST AI ROUTE

router.get("/test", (req, res) => {

    res.status(200).json({
        status: "success",
        message: "G7MASS AI route is working!"
    });

});


// G7MASS AI CHAT API

router.post("/chat", chatRateLimit, async (req, res) => {

    try {

   const { message, history = [] } = req.body;

        // Validate message

        if (typeof message !== "string" || !message.trim()) {

            return res.status(400).json({
                status: "error",
                message: "Please enter a valid message."
            });

        }

        if (message.length > 8000) {

            return res.status(400).json({
                status: "error",
                message: "Message is too long. Maximum 8000 characters allowed."
            });

        }

// VALIDATE CONVERSATION HISTORY

if (!Array.isArray(history) || history.length > 20) {

    return res.status(400).json({
        status: "error",
        message: "Invalid conversation history."
    });

}

for (const item of history) {

    if (
        !item ||
        !["user", "model"].includes(item.role) ||
        typeof item.text !== "string"
    ) {

        return res.status(400).json({
            status: "error",
            message: "Invalid conversation history format."
        });

    }

}

        // GET CURRENT DATE AND TIME (INDIA)

        const currentDateTime = new Date().toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            dateStyle: "full",
            timeStyle: "long"
        });


        // GENERATE AI RESPONSE

        const response = await ai.models.generateContent({

            model: MODEL_NAME,

         contents: [

    ...history.slice(-20).map(item => ({
        role: item.role,
        parts: [
            { text: item.text }
        ]
    })),

    {
        role: "user",
        parts: [
            { text: message.trim() }
        ]
    }

],

            config: {

                systemInstruction: `
                    CURRENT DATE AND TIME: ${currentDateTime}

                    Always use this date and time when answering
                    questions about today's date, current day,
                    or current time.

                    Never guess or invent the current date.

                    You are G7MASS AI, an intelligent AI assistant.

                    Your purpose is to help users understand technology,
                    programming, artificial intelligence, business and
                    general knowledge.

                    Give accurate, helpful and easy-to-understand answers.
                    Explain complex topics step by step when needed.
                    Never pretend to know something you do not know.
                `
            }

        });
        // SEND AI RESPONSE
        res.status(200).json({
            status: "success",
            reply: response.text
        });
    } catch (error) {
        console.error("G7MASS AI Error:", error.message);
        res.status(500).json({
            status: "error",
            message: "G7MASS AI could not generate a response. Please try again."
     });

    }
});
// G7MASS AI IMAGE GENERATION API
router.post("/generate-image", imageRateLimit, async (req, res) => {
    try {
        const { prompt } = req.body;
        // Validate prompt
        if (
            typeof prompt !== "string" ||
            !prompt.trim()
        ) {
            return res.status(400).json({
                status: "error",
                message: "Please enter an image description."
            });
        }
        if (prompt.length > 2000) {
            return res.status(400).json({
                status: "error",
                message: "Image prompt is too long. Maximum 2000 characters."
            });
        }
        // Generate Image using Gemini
       const response = await ai.interactions.create({
    model: "gemini-3.1-flash-image",
   input: prompt.trim()

});
        // Extract Generated Image
        const generatedImage = response.output_image;
        if (!generatedImage?.data) {

            return res.status(500).json({
                status: "error",
                message: "Image generation failed. Please try another prompt."
            });
        }
        // Send Image to Frontend
        res.status(200).json({
            status: "success",
            image: {
                mimeType: generatedImage.mime_type || "image/png",
                base64: generatedImage.data
            }
        });

    } catch (error) {
        console.error(
            "G7MASS Image Generation Error:",
            error.message
        );
        res.status(500).json({
            status: "error",
            message: "G7MASS AI could not generate the image. Please try again."
   });
  }
});
module.exports = router;