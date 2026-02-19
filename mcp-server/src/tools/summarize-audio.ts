import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import * as fs from "fs";
import {
  getDeepgramClient,
  resolveAudioSource,
  makeErrorResponse,
} from "../deepgram-client.js";

export function registerSummarizeAudio(server: McpServer) {
  server.tool(
    "summarize_audio",
    "Transcribe and summarize audio in one step. Returns both the full transcript and an AI-generated summary.",
    {
      source: z
        .string()
        .describe("URL or local file path to the audio file"),
      language: z
        .string()
        .optional()
        .describe("Language code (e.g. 'en'). Default: auto-detect"),
      model: z
        .string()
        .optional()
        .describe("Deepgram STT model ID. Default: 'nova-3'"),
    },
    async ({ source, language, model }) => {
      try {
        const client = getDeepgramClient();
        const audioSource = resolveAudioSource(source);

        const options: Record<string, unknown> = {
          model: model || "nova-3",
          smart_format: true,
          punctuate: true,
          summarize: "v2",
        };

        if (language) options.language = language;

        let result;
        if (audioSource.type === "url") {
          const { result: r } = await client.listen.prerecorded.transcribeUrl(
            { url: audioSource.value },
            options
          );
          result = r;
        } else {
          const fileBuffer = fs.readFileSync(audioSource.value);
          const { result: r } = await client.listen.prerecorded.transcribeFile(
            fileBuffer,
            { ...options, mimetype: audioSource.mimeType }
          );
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
      } catch (error) {
        return makeErrorResponse(error);
      }
    }
  );
}
