import { DeepgramClient } from "@deepgram/sdk";
import { AudioSource } from "./types.js";
/** Returns a lazily-initialized Deepgram client using DEEPGRAM_API_KEY. */
export declare function getDeepgramClient(): DeepgramClient;
/** Detects whether a source string is a URL or a local file path. */
export declare function resolveAudioSource(source: string): AudioSource;
/** Returns the MIME type for a given file extension, defaulting to audio/wav. */
export declare function getMimeType(filePath: string): string;
/** Builds a standardized MCP error response. */
export declare function makeErrorResponse(error: unknown): {
    content: Array<{
        type: "text";
        text: string;
    }>;
    isError: true;
};
