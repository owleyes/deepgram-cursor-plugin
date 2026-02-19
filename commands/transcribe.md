---
name: transcribe
description: Transcribe an audio file or URL
---

# /transcribe

Transcribe audio from a file or URL using Deepgram Nova-3.

## Usage

```
/transcribe <source>
```

Where `<source>` is a local file path or a URL to an audio file.

## Examples

```
/transcribe https://example.com/meeting.mp3
/transcribe ./recordings/interview.wav
/transcribe ~/Downloads/podcast-episode.m4a
```

## Behavior

1. Detect whether the source is a URL or local file.
2. Call `transcribe_audio` with diarization and smart formatting enabled.
3. Display the speaker-labeled transcript.
4. Show metadata (duration, model used).
