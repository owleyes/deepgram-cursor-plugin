# Deepgram Audio AI — Cursor Plugin

Speech-to-text, text-to-speech, and audio intelligence for Cursor IDE, powered by [Deepgram](https://deepgram.com).

## Features

| Tool | What it does |
|------|-------------|
| `transcribe_audio` | Transcribe audio files or URLs — 50+ languages, speaker diarization, keyword boosting |
| `text_to_speech` | Generate natural speech from text — 4+ Aura-2 voices, MP3 output |
| `analyze_audio` | Sentiment analysis, topic detection, intent recognition (English) |
| `summarize_audio` | Transcribe + summarize in one call |
| `list_models` | Browse available Deepgram STT and TTS models |

Plus: **3 skills**, **2 rules**, **1 agent**, and **2 slash commands** for a native Cursor experience.

## Quick Start

### 1. Get a Deepgram API Key

Sign up at [console.deepgram.com](https://console.deepgram.com/) — the free tier includes $200 in credit.

### 2. Install the Plugin

Install from the Cursor Marketplace, or clone and install locally:

```bash
git clone https://github.com/your-username/deepgram-cursor-plugin.git
```

### 3. Configure the API Key

Add your key to Cursor's MCP configuration:

```json
{
  "mcpServers": {
    "deepgram": {
      "command": "node",
      "args": ["<path-to-plugin>/mcp-server/build/index.js"],
      "env": {
        "DEEPGRAM_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

### 4. Use It

```
/transcribe https://example.com/meeting.mp3
/speak Hello, this is a test of Deepgram text-to-speech.
```

Or ask the Audio Engineer agent to help with any audio task.

## Tool Reference

### transcribe_audio

Transcribe audio with speaker labels and smart formatting.

**Parameters:**
- `source` (required) — URL or local file path
- `language` — Language code (default: auto-detect)
- `model` — Deepgram model (default: `nova-3`)
- `diarize` — Speaker diarization (default: `true`)
- `smart_format` — Smart formatting (default: `true`)
- `keywords` — Array of keywords to boost

### text_to_speech

Generate speech audio from text.

**Parameters:**
- `text` (required) — Text to speak (max 2000 chars)
- `model` — Voice model (default: `aura-2-asteria-en`)
- `output_path` — Output file path (default: `./deepgram-tts-output.mp3`)

### analyze_audio

Analyze audio for sentiment, topics, and intents. English only.

**Parameters:**
- `source` (required) — URL or local file path
- `sentiment` — Enable sentiment analysis (default: `true`)
- `topics` — Enable topic detection (default: `true`)
- `intents` — Enable intent recognition (default: `true`)

### summarize_audio

Transcribe and summarize audio in one step.

**Parameters:**
- `source` (required) — URL or local file path
- `language` — Language code (default: auto-detect)
- `model` — Deepgram model (default: `nova-3`)

### list_models

Browse available Deepgram models. No API key required.

**Parameters:**
- `type` — Filter: `stt`, `tts`, or `all` (default: `all`)

## Skills

- **transcribe-meeting** — Guided workflow for meeting transcription with speaker labels
- **generate-speech** — Step-by-step text-to-speech generation with voice selection
- **analyze-audio-sentiment** — Deep audio analysis with sentiment, topics, and intents

## Commands

- `/transcribe <source>` — Quick transcription of a file or URL
- `/speak <text>` — Quick text-to-speech generation

## Agent

**Audio Engineer** — An AI specialist that proactively suggests the best action for your audio files (transcribe, analyze, summarize, or generate speech).

## Development

```bash
cd mcp-server
npm install
npm run build    # Compile TypeScript
npm run dev      # Watch mode
```

Test with the MCP inspector:

```bash
DEEPGRAM_API_KEY=your-key npx @modelcontextprotocol/inspector node build/index.js
```

## License

MIT
