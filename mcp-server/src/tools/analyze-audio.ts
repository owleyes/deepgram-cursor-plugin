import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import * as fs from "fs";
import {
  getDeepgramClient,
  resolveAudioSource,
  makeErrorResponse,
} from "../deepgram-client.js";

export function registerAnalyzeAudio(server: McpServer) {
  server.tool(
    "analyze_audio",
    "Analyze audio for sentiment, topics, and intents using Deepgram Audio Intelligence. Transcribes and analyzes in one step. English only.",
    {
      source: z
        .string()
        .describe("URL or local file path to the audio file"),
      sentiment: z
        .boolean()
        .optional()
        .describe("Enable sentiment analysis. Default: true"),
      topics: z
        .boolean()
        .optional()
        .describe("Enable topic detection. Default: true"),
      intents: z
        .boolean()
        .optional()
        .describe("Enable intent detection. Default: true"),
    },
    async ({ source, sentiment, topics, intents }) => {
      try {
        const client = getDeepgramClient();
        const audioSource = resolveAudioSource(source);

        const enableSentiment = sentiment !== false;
        const enableTopics = topics !== false;
        const enableIntents = intents !== false;

        const options: Record<string, unknown> = {
          model: "nova-3",
          language: "en",
          smart_format: true,
          punctuate: true,
        };

        if (enableSentiment) options.sentiment = true;
        if (enableTopics) options.topics = true;
        if (enableIntents) options.intents = true;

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
              { type: "text", text: "No analysis results returned." },
            ],
          };
        }

        const alt = result.results.channels[0].alternatives[0];
        const sections: string[] = [];

        // Transcript
        sections.push(`## Transcript\n\n${alt.transcript}`);

        // Sentiment analysis
        if (enableSentiment && alt.paragraphs?.paragraphs) {
          const sentiments = alt.paragraphs.paragraphs.flatMap(
            (p: { sentences: Array<{ text: string; sentiment?: string; sentiment_score?: number }> }) =>
              p.sentences.map((s) => ({
                text: s.text,
                sentiment: s.sentiment || "neutral",
                score: s.sentiment_score ?? 0,
              }))
          );

          const overall = sentiments.reduce(
            (acc: number, s: { score: number }) => acc + s.score,
            0
          ) / (sentiments.length || 1);

          const overallLabel =
            overall > 0.1
              ? "Positive"
              : overall < -0.1
                ? "Negative"
                : "Neutral";

          sections.push(
            `## Sentiment Analysis\n\n**Overall:** ${overallLabel} (${overall.toFixed(2)})\n\n` +
              sentiments
                .map(
                  (s: { sentiment: string; score: number; text: string }) =>
                    `- [${s.sentiment} ${s.score.toFixed(2)}] "${s.text}"`
                )
                .join("\n")
          );
        }

        // Topics
        if (enableTopics && result.results.topics) {
          const topicSegments = result.results.topics.segments || [];
          const allTopics = topicSegments.flatMap(
            (seg) => (seg.topics || []).map((t) => ({
              topic: t.topic,
              confidence: t.confidence_score,
            }))
          );

          // Deduplicate by topic name, keep highest confidence
          const topicMap = new Map<string, number>();
          for (const t of allTopics) {
            const existing = topicMap.get(t.topic) || 0;
            if (t.confidence > existing) topicMap.set(t.topic, t.confidence);
          }

          const topicLines = Array.from(topicMap.entries())
            .sort((a, b) => b[1] - a[1])
            .map(([topic, confidence]) => `- **${topic}** (${(confidence * 100).toFixed(0)}%)`);

          if (topicLines.length > 0) {
            sections.push(`## Topics Detected\n\n${topicLines.join("\n")}`);
          }
        }

        // Intents
        if (enableIntents && result.results.intents) {
          const intentSegments = result.results.intents.segments || [];
          const allIntents = intentSegments.flatMap(
            (seg) => (seg.intents || []).map((i) => ({
              intent: i.intent,
              confidence: i.confidence_score,
            }))
          );

          const intentMap = new Map<string, number>();
          for (const i of allIntents) {
            const existing = intentMap.get(i.intent) || 0;
            if (i.confidence > existing) intentMap.set(i.intent, i.confidence);
          }

          const intentLines = Array.from(intentMap.entries())
            .sort((a, b) => b[1] - a[1])
            .map(([intent, confidence]) => `- **${intent}** (${(confidence * 100).toFixed(0)}%)`);

          if (intentLines.length > 0) {
            sections.push(`## Intents Detected\n\n${intentLines.join("\n")}`);
          }
        }

        return {
          content: [{ type: "text", text: sections.join("\n\n---\n\n") }],
        };
      } catch (error) {
        return makeErrorResponse(error);
      }
    }
  );
}
