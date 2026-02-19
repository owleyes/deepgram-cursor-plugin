import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerListModels } from "./tools/list-models.js";
import { registerTranscribeAudio } from "./tools/transcribe-audio.js";
import { registerTextToSpeech } from "./tools/text-to-speech.js";
import { registerAnalyzeAudio } from "./tools/analyze-audio.js";
import { registerSummarizeAudio } from "./tools/summarize-audio.js";

const server = new McpServer({
  name: "deepgram",
  version: "1.0.0",
});

// Register all tools
registerListModels(server);
registerTranscribeAudio(server);
registerTextToSpeech(server);
registerAnalyzeAudio(server);
registerSummarizeAudio(server);

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
