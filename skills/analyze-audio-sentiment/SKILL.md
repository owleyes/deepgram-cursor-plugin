---
name: analyze-audio-sentiment
description: Analyze audio for sentiment, topics, and speaker intent
---

# Analyze Audio Sentiment

Use this skill to perform deep analysis on audio content — extracting sentiment, topics, and intents.

## Steps

1. Ask the user for the audio source (file path or URL).
2. Confirm the audio is in English (Audio Intelligence currently supports English only).
3. Call the `analyze_audio` MCP tool with:
   - `source`: the audio file or URL
   - `sentiment`: true
   - `topics`: true
   - `intents`: true
4. Present the structured analysis:
   - **Overall sentiment** with score
   - **Per-sentence sentiment** breakdown
   - **Topics** detected with confidence scores
   - **Intents** detected with confidence scores
5. Offer to interpret the results or compare with other audio.

## Use Cases

- Customer call analysis — identify frustrated callers
- Meeting mood tracking — gauge team sentiment over time
- Content review — understand the emotional tone of podcasts or interviews
