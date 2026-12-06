import { pipeline, env } from '@huggingface/transformers';

// Run 100% in browser without trying to read local filesystem models
env.allowLocalModels = false;

type AsrPipeline = (
  audio: Float32Array,
  options?: Record<string, unknown>
) => Promise<{ text: string } | { text: string }[]>;

let cachedTranscriber: AsrPipeline | null = null;

async function decodeAudioTo16kMono(file: File): Promise<Float32Array> {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

  const audioCtx = new AudioCtx({ sampleRate: 16000 });
  try {
    const decoded = await audioCtx.decodeAudioData(arrayBuffer);
    if (decoded.numberOfChannels === 1) {
      return decoded.getChannelData(0);
    }
    // Mix multi-channel audio down to mono
    const length = decoded.length;
    const mono = new Float32Array(length);
    for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
      const channelData = decoded.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        mono[i] += channelData[i] / decoded.numberOfChannels;
      }
    }
    return mono;
  } finally {
    await audioCtx.close();
  }
}

export async function transcribeAudioFile(
  file: File,
  onStatus?: (message: string, progress?: number) => void
): Promise<string> {
  onStatus?.('Reading audio file...', 10);
  const audioData = await decodeAudioTo16kMono(file);

  if (!cachedTranscriber) {
    onStatus?.('Loading speech engine (first time only)...', 25);
    const asr = await pipeline(
      'automatic-speech-recognition',
      'Xenova/whisper-tiny.en',
      {
        progress_callback: (info: { status?: string; progress?: number }) => {
          if (info.status === 'progress' && typeof info.progress === 'number') {
            const pct = Math.min(85, Math.max(25, Math.round(25 + info.progress * 0.6)));
            onStatus?.('Loading speech engine (first time only)...', pct);
          }
        },
      }
    );
    cachedTranscriber = asr as unknown as AsrPipeline;
  }

  onStatus?.('Transcribing voice message...', 90);
  const output = await cachedTranscriber(audioData, {
    chunk_length_s: 30,
    stride_length_s: 5,
  });

  const text = Array.isArray(output) ? output.map((o) => o.text).join(' ') : output.text;
  onStatus?.('Done', 100);
  return text.trim();
}
