/** Resolved audio source: either a URL or a local file path with its MIME type. */
export interface AudioSource {
    type: "url" | "file";
    value: string;
    mimeType?: string;
}
export interface TranscriptionOptions {
    source: string;
    language?: string;
    model?: string;
    diarize?: boolean;
    punctuate?: boolean;
    smart_format?: boolean;
    keywords?: string[];
}
export interface TTSOptions {
    text: string;
    model?: string;
    output_path?: string;
}
export interface AnalysisOptions {
    source: string;
    sentiment?: boolean;
    topics?: boolean;
    intents?: boolean;
    language?: string;
}
export interface SummarizeOptions {
    source: string;
    language?: string;
    model?: string;
}
export interface DeepgramModel {
    name: string;
    id: string;
    description: string;
    type: "stt" | "tts";
    languages?: string[];
}
