---
name: transcribe-meeting
description: Transcribe a meeting recording with speaker labels and timestamps
---

# Transcribe Meeting

Use this skill to transcribe a meeting recording into a readable, speaker-labeled transcript.

## Steps

1. Ask the user for the audio source (file path or URL).
2. Call the `transcribe_audio` MCP tool with:
   - `source`: the user's audio file or URL
   - `diarize`: true (to label speakers)
   - `smart_format`: true (for readable output)
   - `model`: "nova-3"
3. Present the diarized transcript to the user.
4. Offer to:
   - Summarize the key points
   - Extract action items
   - Identify participants by name if the user provides context

## Tips

- For best results, use high-quality audio (16kHz+ sample rate).
- Deepgram supports 50+ languages — specify `language` if not English.
- Use `keywords` to boost recognition of domain-specific terms (company names, product names, etc.).
