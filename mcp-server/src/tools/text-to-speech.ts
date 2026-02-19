import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";
import { getDeepgramClient, makeErrorResponse } from "../deepgram-client.js";

const MAX_TEXT_LENGTH = 2000;

export function registerTextToSpeech(server: McpServer) {
  server.tool(
    "text_to_speech",
    "Generate speech audio from text using Deepgram Aura-2 voices. Outputs an MP3 file.",
    {
      text: z
        .string()
        .describe(
          `Text to convert to speech (max ${MAX_TEXT_LENGTH} characters)`
        ),
      model: z
        .string()
        .optional()
        .describe(
          "Voice model ID (e.g. 'aura-2-asteria-en', 'aura-2-orion-en'). Default: 'aura-2-asteria-en'. Use list_models to see all voices."
        ),
      output_path: z
        .string()
        .optional()
        .describe(
          "Output file path for the generated audio. Default: './deepgram-tts-output.mp3'"
        ),
    },
    async ({ text, model, output_path }) => {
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

        const client = getDeepgramClient();
        const voiceModel = model || "aura-2-asteria-en";
        const outputFile = path.resolve(
          output_path || "./deepgram-tts-output.mp3"
        );

        const response = await client.speak.request(
          { text },
          { model: voiceModel }
        );

        const stream = await response.getStream();
        if (!stream) {
          return makeErrorResponse("No audio stream returned from Deepgram");
        }

        // Read stream into buffer
        const reader = stream.getReader();
        const chunks: Uint8Array[] = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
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
      } catch (error) {
        return makeErrorResponse(error);
      }
    }
  );
}
