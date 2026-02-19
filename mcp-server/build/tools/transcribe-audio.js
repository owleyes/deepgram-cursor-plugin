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
exports.registerTranscribeAudio = registerTranscribeAudio;
const zod_1 = require("zod");
const fs = __importStar(require("fs"));
const deepgram_client_js_1 = require("../deepgram-client.js");
function registerTranscribeAudio(server) {
    server.tool("transcribe_audio", "Transcribe audio from a URL or local file path. Supports 50+ languages, speaker diarization, and keyword boosting.", {
        source: zod_1.z
            .string()
            .describe("URL or local file path to the audio file"),
        language: zod_1.z
            .string()
            .optional()
            .describe("Language code (e.g. 'en', 'es', 'fr'). Default: auto-detect"),
        model: zod_1.z
            .string()
            .optional()
            .describe("Deepgram model ID (e.g. 'nova-3'). Default: 'nova-3'"),
        diarize: zod_1.z
            .boolean()
            .optional()
            .describe("Enable speaker diarization. Default: true"),
        smart_format: zod_1.z
            .boolean()
            .optional()
            .describe("Enable smart formatting (punctuation, casing, paragraphs). Default: true"),
        keywords: zod_1.z
            .array(zod_1.z.string())
            .optional()
            .describe("Keywords to boost recognition (e.g. ['Deepgram', 'API'])"),
    }, async ({ source, language, model, diarize, smart_format, keywords }) => {
        try {
            const client = (0, deepgram_client_js_1.getDeepgramClient)();
            const audioSource = (0, deepgram_client_js_1.resolveAudioSource)(source);
            const options = {
                model: model || "nova-3",
                smart_format: smart_format !== false,
                diarize: diarize !== false,
                punctuate: true,
            };
            if (language)
                options.language = language;
            if (keywords && keywords.length > 0) {
                options.keywords = keywords;
            }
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
                        { type: "text", text: "No transcription results returned." },
                    ],
                };
            }
            const alt = result.results.channels[0].alternatives[0];
            // Format with diarization if available
            if (alt.paragraphs?.paragraphs) {
                const paragraphs = alt.paragraphs.paragraphs;
                const formatted = paragraphs
                    .map((p) => {
                    const speaker = p.speaker !== undefined ? `**Speaker ${p.speaker}:** ` : "";
                    const text = p.sentences
                        .map((s) => s.text)
                        .join(" ");
                    return `${speaker}${text}`;
                })
                    .join("\n\n");
                const metadata = result.metadata;
                const duration = metadata?.duration
                    ? `\n\n---\n*Duration: ${Math.round(metadata.duration)}s | Model: ${metadata.model_info?.[Object.keys(metadata.model_info)[0]]?.name || model || "nova-3"}*`
                    : "";
                return {
                    content: [
                        {
                            type: "text",
                            text: `## Transcription\n\n${formatted}${duration}`,
                        },
                    ],
                };
            }
            // Fallback: plain transcript
            return {
                content: [
                    {
                        type: "text",
                        text: `## Transcription\n\n${alt.transcript}`,
                    },
                ],
            };
        }
        catch (error) {
            return (0, deepgram_client_js_1.makeErrorResponse)(error);
        }
    });
}
