"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const list_models_js_1 = require("./tools/list-models.js");
const transcribe_audio_js_1 = require("./tools/transcribe-audio.js");
const text_to_speech_js_1 = require("./tools/text-to-speech.js");
const analyze_audio_js_1 = require("./tools/analyze-audio.js");
const summarize_audio_js_1 = require("./tools/summarize-audio.js");
const server = new mcp_js_1.McpServer({
    name: "deepgram",
    version: "1.0.0",
});
// Register all tools
(0, list_models_js_1.registerListModels)(server);
(0, transcribe_audio_js_1.registerTranscribeAudio)(server);
(0, text_to_speech_js_1.registerTextToSpeech)(server);
(0, analyze_audio_js_1.registerAnalyzeAudio)(server);
(0, summarize_audio_js_1.registerSummarizeAudio)(server);
// Start the server
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
}
main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
