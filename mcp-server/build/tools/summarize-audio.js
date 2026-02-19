"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSummarizeAudio = registerSummarizeAudio;
const zod_1 = require("zod");
const fs = __importStar(require("fs"));
const deepgram_client_js_1 = require("../deepgram-client.js");
function registerSummarizeAudio(server) {
    server.tool("summarize_audio", "Transcribe and summarize audio in one step. Returns both the full transcript and an AI-generated summary.", {
        source: zod_1.z
            .string()
            .describe("URL or local file path to the audio file"),
        language: zod_1.z
            .string()
            .optional()
            .describe("Language code (e.g. 'en'). Default: auto-detect"),
        model: zod_1.z
            .string()
            .optional()
            .describe("Deepgram STT model ID. Default: 'nova-3'"),
    }, async ({ source, language, model }) => {
        try {
            const client = (0, deepgram_client_js_1.getDeepgramClient)();
            const audioSource = (0, deepgram_client_js_1.resolveAudioSource)(source);
            const options = {
                model: model || "nova-3",
                smart_format: true,
                punctuate: true,
                summarize: "v2",
            };
            if (language)
                options.language = language;
            let result;
            if (audioSource.type === "url") {
                const { result: r } = await client.listen.prerecorded.transcribeUrl({ url: audioSource.value }, options);
                result = r;
            }
            else {
                const fileBuffer = fs.readFileSync(audioSource.value);
                const { result: r } = await client.listen.prerecorded.transcribeFile(fileBuffer, { ...options, mimetype: audioSource.mimeType });
                result = r;
            }
            if (!result?.results?.channels?.[0]?.alternatives?.[0]) {
                return {
                    content: [
                        { type: "text", text: "No results returned." },
                    ],
                };
            }
            const alt = result.results.channels[0].alternatives[0];
            const transcript = alt.transcript || "No transcript available.";
            // Extract summary
            const summaries = result.results.summary;
            let summaryText = "Summary not available for this audio.";
            if (summaries?.short) {
                summaryText = summaries.short;
            }
            const metadata = result.metadata;
            const duration = metadata?.duration
                ? `${Math.round(metadata.duration)}s`
                : "unknown";
            return {
                content: [
                    {
                        type: "text",
                        text: `## Summary\n\n${summaryText}\n\n---\n\n## Full Transcript\n\n${transcript}\n\n---\n*Duration: ${duration} | Model: ${model || "nova-3"}*`,
                    },
                ],
            };
        }
        catch (error) {
            return (0, deepgram_client_js_1.makeErrorResponse)(error);
        }
    });
}
