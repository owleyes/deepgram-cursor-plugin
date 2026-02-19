---
name: speak
description: Generate speech audio from text
---

# /speak

Convert text to natural speech using Deepgram Aura-2 voices.

## Usage

```
/speak <text>
```

## Examples

```
/speak Hello, welcome to our product demo.
/speak The quarterly results show a 15% increase in revenue.
```

## Options

You can specify a voice by including it in your message:

```
/speak [orion] This is a male voice reading the text.
/speak [luna] This is a warm, conversational female voice.
```

Available voices: `asteria` (default), `orion`, `luna`, `arcas`.

## Behavior

1. Parse the text (and optional voice selection).
2. Validate text is under 2000 characters.
3. Call `text_to_speech` with the selected voice model.
4. Report the output file path and size.
