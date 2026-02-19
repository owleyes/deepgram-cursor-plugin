import { createClient, DeepgramClient } from "@deepgram/sdk";
import { AudioSource } from "./types.js";
import * as fs from "fs";
import * as path from "path";

let client: DeepgramClient | null = null;

/** Returns a lazily-initialized Deepgram client using DEEPGRAM_API_KEY. */
export function getDeepgramClient(): DeepgramClient {
  if (!client) {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) {
      throw new Error(
        "DEEPGRAM_API_KEY environment variable is not set. " +
          "Get a free key at https://console.deepgram.com/"
      );
    }
    client = createClient(apiKey);
  }
  return client;
}

/** Detects whether a source string is a URL or a local file path. */
export function resolveAudioSource(source: string): AudioSource {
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

const MIME_MAP: Record<string, string> = {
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
export function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_MAP[ext] || "audio/wav";
}

/** Builds a standardized MCP error response. */
export function makeErrorResponse(error: unknown): {
  content: Array<{ type: "text"; text: string }>;
  isError: true;
} {
  const message =
    error instanceof Error ? error.message : String(error);
  return {
    content: [{ type: "text", text: `Error: ${message}` }],
    isError: true,
  };
}
