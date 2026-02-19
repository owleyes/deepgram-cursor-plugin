import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import * as fs from "fs";
import {
  getDeepgramClient,
  resolveAudioSource,
  makeErrorResponse,
} from "../deepgram-client.js";

export function registerTranscribeAudio(server: McpServer) {
  server.tool(
    "transcribe_audio",
    "Transcribe audio from a URL or local file path. Supports 50+ languages, speaker diarization, and keyword boosting.",
    {
      source: z
        .string()
        .describe("URL or local file path to the audio file"),
      language: z
        .string()
        .optional()
        .describe("Language code (e.g. 'en', 'es', 'fr'). Default: auto-detect"),
      model: z
        .string()
        .optional()
        .describe("Deepgram model ID (e.g. 'nova-3'). Default: 'nova-3'"),
      diarize: z
        .boolean()
        .optional()
        .describe("Enable speaker diarization. Default: true"),
      smart_format: z
        .boolean()
        .optional()
        .describe("Enable smart formatting (punctuation, casing, paragraphs). Default: true"),
      keywords: z
        .array(z.string())
        .optional()
        .describe("Keywords to boost recognition (e.g. ['Deepgram', 'API'])"),
    },
    async ({ source, language, model, diarize, smart_format, keywords }) => {
      try {
        const client = getDeepgramClient();
        const audioSource = resolveAudioSource(source);

        const options: Record<string, unknown> = {
          model: model || "nova-3",
          smart_format: smart_format !== false,
          diarize: diarize !== false,
          punctuate: true,
        };

        if (language) options.language = language;
        if (keywords && keywords.length > 0) {
          options.keywords = keywords;
        }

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
              { type: "text", text: "No transcription results returned." },
            ],
          };
        }

        const alt = result.results.channels[0].alternatives[0];

        // Format with diarization if available
        if (alt.paragraphs?.paragraphs) {
          const paragraphs = alt.paragraphs.paragraphs;
          const formatted = paragraphs
            .map((p: { speaker?: number; sentences: Array<{ text: string }> }) => {
              const speaker =
                p.speaker !== undefined ? `**Speaker ${p.speaker}:** ` : "";
              const text = p.sentences
                .map((s: { text: string }) => s.text)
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
      } catch (error) {
        return makeErrorResponse(error);
      }
    }
  );
}
