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
exports.getDeepgramClient = getDeepgramClient;
exports.resolveAudioSource = resolveAudioSource;
exports.getMimeType = getMimeType;
exports.makeErrorResponse = makeErrorResponse;
const sdk_1 = require("@deepgram/sdk");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let client = null;
/** Returns a lazily-initialized Deepgram client using DEEPGRAM_API_KEY. */
function getDeepgramClient() {
    if (!client) {
        const apiKey = process.env.DEEPGRAM_API_KEY;
        if (!apiKey) {
            throw new Error("DEEPGRAM_API_KEY environment variable is not set. " +
                "Get a free key at https://console.deepgram.com/");
        }
        client = (0, sdk_1.createClient)(apiKey);
    }
    return client;
}
/** Detects whether a source string is a URL or a local file path. */
function resolveAudioSource(source) {
    if (source.startsWith("http://") || source.startsWith("https://")) {
        return { type: "url", value: source };
    }
    const resolved = path.resolve(source);
    if (!fs.existsSync(resolved)) {
        throw new Error(`File not found: ${resolved}`);
    }
    return {
        type: "file",
        value: resolved,
        mimeType: getMimeType(resolved),
    };
}
const MIME_MAP = {
    ".wav": "audio/wav",
    ".mp3": "audio/mpeg",
    ".mp4": "audio/mp4",
    ".m4a": "audio/mp4",
    ".ogg": "audio/ogg",
    ".flac": "audio/flac",
    ".webm": "audio/webm",
    ".aac": "audio/aac",
    ".wma": "audio/x-ms-wma",
    ".amr": "audio/amr",
};
/** Returns the MIME type for a given file extension, defaulting to audio/wav. */
function getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    return MIME_MAP[ext] || "audio/wav";
}
/** Builds a standardized MCP error response. */
function makeErrorResponse(error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
        content: [{ type: "text", text: `Error: ${message}` }],
        isError: true,
    };
}
