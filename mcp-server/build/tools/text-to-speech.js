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
exports.registerTextToSpeech = registerTextToSpeech;
const zod_1 = require("zod");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const deepgram_client_js_1 = require("../deepgram-client.js");
const MAX_TEXT_LENGTH = 2000;
function registerTextToSpeech(server) {
    server.tool("text_to_speech", "Generate speech audio from text using Deepgram Aura-2 voices. Outputs an MP3 file.", {
        text: zod_1.z
            .string()
            .describe(`Text to convert to speech (max ${MAX_TEXT_LENGTH} characters)`),
        model: zod_1.z
            .string()
            .optional()
            .describe("Voice model ID (e.g. 'aura-2-asteria-en', 'aura-2-orion-en'). Default: 'aura-2-asteria-en'. Use list_models to see all voices."),
        output_path: zod_1.z
            .string()
            .optional()
            .describe("Output file path for the generated audio. Default: './deepgram-tts-output.mp3'"),
    }, async ({ text, model, output_path }) => {
        try {
            if (text.length > MAX_TEXT_LENGTH) {
                return {
                    content: [
                        {
                            type: "text",
                            text: `Error: Text exceeds the ${MAX_TEXT_LENGTH}-character limit (${text.length} chars). Please shorten the text or split it into multiple calls.`,
                        },
                    ],
                    isError: true,
                };
            }
            const client = (0, deepgram_client_js_1.getDeepgramClient)();
            const voiceModel = model || "aura-2-asteria-en";
            const outputFile = path.resolve(output_path || "./deepgram-tts-output.mp3");
            const response = await client.speak.request({ text }, { model: voiceModel });
            const stream = await response.getStream();
            if (!stream) {
                return (0, deepgram_client_js_1.makeErrorResponse)("No audio stream returned from Deepgram");
            }
            // Read stream into buffer
            const reader = stream.getReader();
            const chunks = [];
            while (true) {
                const { done, value } = await reader.read();
                if (done)
                    break;
                chunks.push(value);
            }
            const audioBuffer = Buffer.concat(chunks);
            fs.writeFileSync(outputFile, audioBuffer);
            const sizeKB = Math.round(audioBuffer.length / 1024);
            return {
                content: [
                    {
                        type: "text",
                        text: `Audio generated successfully.\n\n- **File:** ${outputFile}\n- **Size:** ${sizeKB} KB\n- **Voice:** ${voiceModel}\n- **Text length:** ${text.length} chars`,
                    },
                ],
            };
        }
        catch (error) {
            return (0, deepgram_client_js_1.makeErrorResponse)(error);
        }
    });
}
