"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerListModels = registerListModels;
const zod_1 = require("zod");
const MODELS = [
    {
        name: "Nova-3",
        id: "nova-3",
        description: "Latest and most accurate STT model. Best for general use, meetings, calls, and media.",
        type: "stt",
        languages: ["en", "es", "fr", "de", "it", "pt", "nl", "ja", "ko", "zh", "hi", "ru"],
    },
    {
        name: "Nova-2",
        id: "nova-2",
        description: "Previous-generation STT with excellent accuracy. Supports 36+ languages.",
        type: "stt",
        languages: ["en", "es", "fr", "de", "it", "pt", "nl", "ja", "ko", "zh"],
    },
    {
        name: "Whisper (Cloud)",
        id: "whisper-large",
        description: "OpenAI Whisper hosted on Deepgram infrastructure. Good for multilingual use.",
        type: "stt",
        languages: ["multi"],
    },
    {
        name: "Aura-2 Asteria",
        id: "aura-2-asteria-en",
        description: "High-quality female English voice. Natural and expressive.",
        type: "tts",
    },
    {
        name: "Aura-2 Orion",
        id: "aura-2-orion-en",
        description: "High-quality male English voice. Clear and professional.",
        type: "tts",
    },
    {
        name: "Aura-2 Luna",
        id: "aura-2-luna-en",
        description: "Warm female English voice. Conversational tone.",
        type: "tts",
    },
    {
        name: "Aura-2 Arcas",
        id: "aura-2-arcas-en",
        description: "Deep male English voice. Authoritative tone.",
        type: "tts",
    },
];
function registerListModels(server) {
    server.tool("list_models", "Browse available Deepgram models for speech-to-text and text-to-speech. No API key required.", {
        type: zod_1.z
            .enum(["stt", "tts", "all"])
            .optional()
            .describe("Filter by model type: 'stt', 'tts', or 'all' (default: 'all')"),
    }, async ({ type }) => {
        const filter = type || "all";
        const filtered = filter === "all"
            ? MODELS
            : MODELS.filter((m) => m.type === filter);
        const lines = filtered.map((m) => {
            const langInfo = m.languages && m.languages.length > 0
                ? ` | Languages: ${m.languages.join(", ")}`
                : "";
            return `**${m.name}** (\`${m.id}\`) [${m.type.toUpperCase()}]\n  ${m.description}${langInfo}`;
        });
        return {
            content: [
                {
                    type: "text",
                    text: `## Deepgram Models (${filter.toUpperCase()})\n\n${lines.join("\n\n")}`,
                },
            ],
        };
    });
}
