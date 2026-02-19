---
name: generate-speech
description: Generate natural speech audio from text using Deepgram Aura-2 voices
---

# Generate Speech

Use this skill to convert text into natural-sounding speech audio.

## Steps

1. Ask the user for the text they want to convert to speech.
2. If the text exceeds 2000 characters, help them shorten it or split it into sections.
3. Ask the user which voice they prefer (or use `list_models` with `type: "tts"` to show options):
   - `aura-2-asteria-en` — Female, natural and expressive (default)
   - `aura-2-orion-en` — Male, clear and professional
   - `aura-2-luna-en` — Female, warm and conversational
   - `aura-2-arcas-en` — Male, deep and authoritative
4. Call the `text_to_speech` MCP tool with the text, chosen model, and output path.
5. Confirm the output file location and size.

## Tips

- Output is MP3 format.
- The 2000-character limit is a Deepgram API constraint. For longer text, split into logical paragraphs and generate multiple files.
- Great for generating voiceovers, accessibility audio, or pronunciation examples.
