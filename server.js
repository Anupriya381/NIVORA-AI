require("dotenv").config();

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");
const multer = require("multer");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const upload = multer({
    storage: multer.memoryStorage()
});

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    timeout: 30000,
    maxRetries: 0
});


app.post(
    "/api/analyze-complaint",
    upload.single("image"),
    async (req, res) => {

        try {

            const {
                category,
                location,
                description
            } = req.body;

            const imageFile = req.file;

            console.log("");
            console.log("📩 Complaint received");
            console.log("Category:", category);
            console.log("Location:", location);
            console.log(
                "📷 Image:",
                imageFile
                    ? imageFile.originalname
                    : "No image"
            );

            console.time("🤖 AI_ANALYSIS");

            const response =
                await client.responses.create({

                    model: "gpt-5.6-luna",

                    input: [
                        {
                            role: "user",

                            content: [

                                {
                                    type: "input_text",

                                    text: `Analyze this civic complaint and return ONLY JSON.

Category: ${category}
Location: ${location}
Description: ${description}

Use the image as additional evidence if provided.

Priority rules:

- HIGH: serious danger, major blockage, flooding, road collapse, severe leakage, public safety risk, or issue affecting many people.

- MEDIUM: clear public issue that needs timely action but is not immediately dangerous.

- LOW: minor issue with limited impact and no immediate safety risk.

Do NOT decide priority from category alone.

Consider the description, image evidence, and location together.

JSON format:

{
  "priority": "HIGH",
  "department": "department name",
  "estimatedResolution": "time",
  "reason": "short reason"
}

Priority must be HIGH, MEDIUM, or LOW.`
                                },

                                ...(imageFile
                                    ? [
                                        {
                                            type: "input_image",

                                            image_url:
                                                `data:${imageFile.mimetype};base64,${imageFile.buffer.toString("base64")}`
                                        }
                                    ]
                                    : [])

                            ]
                        }
                    ]
                });

            console.timeEnd("🤖 AI_ANALYSIS");

            console.log("🤖 AI Response received");

            const result =
                JSON.parse(response.output_text);

            console.log("✅ AI Result:", result);

            res.json(result);

        }

        catch (error) {

            console.error("");
            console.error("❌ AI ERROR:");
            console.error(error);

            res.status(500).json({
                error: "AI analysis failed"
            });

        }

    }
);


// SERVER
const server = app.listen(
    3000,
    () => {

        console.log("");
        console.log("=================================");
        console.log("🚀 NIVORA AI SERVER STARTED");
        console.log("🌐 http://localhost:3000");
        console.log("=================================");
        console.log("");

    }
);


// SERVER ERROR
server.on("error", (error) => {

    console.error("");
    console.error("❌ SERVER ERROR:");
    console.error(error);

});


// UNEXPECTED ERROR
process.on("uncaughtException", (error) => {

    console.error("");
    console.error("❌ UNCAUGHT ERROR:");
    console.error(error);

});


// UNHANDLED PROMISE ERROR
process.on("unhandledRejection", (error) => {

    console.error("");
    console.error("❌ UNHANDLED PROMISE ERROR:");
    console.error(error);

});