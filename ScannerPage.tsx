import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createWorker } from 'tesseract.js';
import {
  MessageSquareText,
  Image as ImageIcon,
  Mic,
  MicOff,
  Link2,
  ShieldCheck,
  Upload,
  Loader2,
  Trash2,
  AlertCircle,
  FileAudio,
} from 'lucide-react';
import { analyzeContent, InputSource } from '../ml/scamAnalyzer';
import { transcribeAudioFile } from '../ml/audioTranscriber';
import { DEMO_SAMPLES } from '../ml/samples';
import { useApp } from '../context/AppContext';

// Minimal TypeScript definitions for browser Web Speech Recognition
interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const ScannerPage: React.FC = () => {
  const navigate = useNavigate();
  const { language, addScan } = useApp();

  const [activeTab, setActiveTab] = useState<InputSource>('text');
  const [textInput, setTextInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [voiceText, setVoiceText] = useState('');
  const [ocrText, setOcrText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ocrProgress, setOcrProgress] = useState<number>(0);
  const [isScanningOcr, setIsScanningOcr] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [audioFileName, setAudioFileName] = useState<string | null>(null);
  const [isTranscribingAudio, setIsTranscribingAudio] = useState(false);
  const [audioStatus, setAudioStatus] = useState<string>('');
  const [audioProgress, setAudioProgress] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const tabs: { id: InputSource; label: string; sub: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'text', label: 'Text / SMS', sub: 'WhatsApp or SMS', icon: MessageSquareText },
    { id: 'screenshot', label: 'Screenshot', sub: 'Upload an image', icon: ImageIcon },
    { id: 'voice', label: 'Voice / Call', sub: 'Upload or Record', icon: Mic },
    { id: 'url', label: 'Link / URL', sub: 'Phishing Check', icon: Link2 },
  ];

  const handleAudioUpload = async (file: File) => {
    setErrorMsg(null);
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|webm|aac)$/i.test(file.name)) {
      setErrorMsg('Please upload a valid audio file (MP3, WAV, M4A, OGG, or WEBM).');
      return;
    }

    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
    }
    setAudioPreviewUrl(URL.createObjectURL(file));
    setAudioFileName(file.name);
    setVoiceText('');
    setIsTranscribingAudio(true);
    setAudioProgress(10);
    setAudioStatus('Reading audio file...');

    try {
      const transcript = await transcribeAudioFile(file, (msg, pct) => {
        setAudioStatus(msg);
        if (typeof pct === 'number') setAudioProgress(pct);
      });
      if (!transcript) {
        setErrorMsg('No clear speech was detected in this voice message. Try a clearer recording.');
      } else {
        setVoiceText(transcript);
      }
    } catch {
      setErrorMsg('Could not transcribe this audio file. Please try a WAV or MP3 recording.');
    } finally {
      setIsTranscribingAudio(false);
      setAudioStatus('');
      setAudioProgress(0);
    }
  };

  const handleImageUpload = async (file: File) => {
    setErrorMsg(null);
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload a valid image file (PNG, JPG, or WEBP).');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setOcrText('');
    setIsScanningOcr(true);
    setOcrProgress(5);

    try {
      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            setOcrProgress(Math.max(10, Math.round(m.progress * 100)));
          }
        },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();
      const extracted = data.text.trim();
      if (!extracted) {
        setErrorMsg('No readable text found in this image. Try a clearer screenshot.');
      } else {
        setOcrText(extracted);
      }
    } catch {
      setErrorMsg('Could not read text from the screenshot. Please try another image.');
    } finally {
      setIsScanningOcr(false);
      setOcrProgress(0);
    }
  };

  const toggleRecording = () => {
    setErrorMsg(null);
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setErrorMsg(
        'Live microphone recording is supported in Chrome & Edge. You can also paste a call transcript or click the sample button below.'
      );
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    let finalTranscript = voiceText ? `${voiceText} ` : '';
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = 0; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += `${chunk} `;
        } else {
          interim += chunk;
        }
      }
      setVoiceText((finalTranscript + interim).trim());
    };

    recognition.onerror = () => {
      setIsRecording(false);
      setErrorMsg('Microphone permission denied or no mic detected. You can use the sample voice transcript below.');
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  const getCurrentContent = (): string => {
    if (activeTab === 'text') return textInput.trim();
    if (activeTab === 'screenshot') return ocrText.trim();
    if (activeTab === 'voice') return voiceText.trim();
    return urlInput.trim();
  };

  const handleAnalyze = () => {
    setErrorMsg(null);
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }

    const content = getCurrentContent();
    if (!content) {
      setErrorMsg('Please enter or upload something suspicious to scan first.');
      return;
    }

    const result = analyzeContent(content, activeTab, language);
    addScan(result);
    navigate(`/result/${result.id}`, { state: { result } });
  };

  const tabSamples = DEMO_SAMPLES.filter((s) =>
    activeTab === 'screenshot' ? s.source === 'text' : s.source === activeTab
  );

  return (
    <div className="min-h-[calc(100vh-140px)] bg-gradient-to-b from-[#F2FBF7] to-white py-10 sm:py-14 animate-fade-up">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B]">
            Scam Scanner
          </h1>
          <p className="text-[#1E293B]/70 mt-2 text-base">
            Select a tab below to check any suspicious message, screenshot, voice call, or link.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setErrorMsg(null);
                }}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#059669] text-white border-[#059669] shadow-lg shadow-[#059669]/20'
                    : 'bg-white text-[#1E293B] border-[#059669]/15 hover:border-[#059669]/45 hover:bg-[#F2FBF7]/60'
                }`}
              >
                <Icon className={`w-5 h-5 mb-2 ${isActive ? 'text-white' : 'text-[#059669]'}`} />
                <p className="font-bold text-sm leading-tight">{tab.label}</p>
                <p className={`text-xs mt-0.5 ${isActive ? 'text-white/80' : 'text-[#1E293B]/55'}`}>
                  {tab.sub}
                </p>
              </button>
            );
          })}
        </div>

        {/* Main Input Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#059669]/8 border border-[#059669]/15">
          {/* TAB 1: TEXT / SMS */}
          {activeTab === 'text' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label htmlFor="scam-text" className="text-sm font-bold text-[#1E293B]">
                  Paste SMS, WhatsApp, or Email Message
                </label>
                {textInput && (
                  <button
                    type="button"
                    onClick={() => setTextInput('')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E293B]/55 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear
                  </button>
                )}
              </div>
              <textarea
                id="scam-text"
                rows={6}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Paste Here..."
                className="w-full rounded-2xl bg-[#F2FBF7]/60 border border-[#059669]/20 focus:border-[#059669] focus:bg-white focus:outline-none p-4 text-base text-[#1E293B] placeholder:text-[#1E293B]/40 transition-all resize-y"
              />
            </div>
          )}

          {/* TAB 2: SCREENSHOT OCR */}
          {activeTab === 'screenshot' && (
            <div className="space-y-5">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleImageUpload(file);
                }}
                className="border-2 border-dashed border-[#059669]/30 hover:border-[#059669] rounded-2xl p-8 text-center bg-[#F2FBF7]/50 hover:bg-[#F2FBF7] transition-all cursor-pointer"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file);
                  }}
                />
                <div className="w-12 h-12 rounded-2xl bg-[#059669]/12 text-[#059669] flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="font-bold text-[#1E293B]">
                  Click to Upload Screenshot or Drag & Drop
                </p>
                <p className="text-xs text-[#1E293B]/60 mt-1">
                  Supports PNG, JPG, and WEBP screenshots
                </p>
              </div>

              {imagePreview && (
                <div className="grid sm:grid-cols-2 gap-4 items-start">
                  <div className="rounded-2xl overflow-hidden border border-[#059669]/15 bg-[#F2FBF7]/40 p-2">
                    <img
                      src={imagePreview}
                      alt="Uploaded screenshot preview"
                      className="w-full max-h-56 object-contain rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-[#059669]">
                        Extracted Text (Editable)
                      </span>
                      {isScanningOcr && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669]">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Reading {ocrProgress}%
                        </span>
                      )}
                    </div>
                    {isScanningOcr ? (
                      <div className="w-full h-3 bg-[#F2FBF7] rounded-full overflow-hidden border border-[#059669]/15">
                        <div
                          className="h-full bg-[#059669] transition-all duration-200"
                          style={{ width: `${ocrProgress}%` }}
                        />
                      </div>
                    ) : (
                      <textarea
                        rows={6}
                        value={ocrText}
                        onChange={(e) => setOcrText(e.target.value)}
                        placeholder="Extracted text from your screenshot will appear here..."
                        className="w-full rounded-xl bg-[#F2FBF7]/60 border border-[#059669]/20 focus:border-[#059669] focus:bg-white focus:outline-none p-3 text-sm text-[#1E293B]"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VOICE / CALL */}
          {activeTab === 'voice' && (
            <div className="space-y-5">
              {/* Upload Voice Message Box */}
              <div
                onClick={() => audioInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleAudioUpload(file);
                }}
                className="border-2 border-dashed border-[#059669]/30 hover:border-[#059669] rounded-2xl p-6 text-center bg-[#F2FBF7]/50 hover:bg-[#F2FBF7] transition-all cursor-pointer"
              >
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleAudioUpload(file);
                  }}
                />
                <div className="w-11 h-11 rounded-2xl bg-[#059669]/12 text-[#059669] flex items-center justify-center mx-auto mb-2.5">
                  <FileAudio className="w-5 h-5" />
                </div>
                <p className="font-bold text-sm text-[#1E293B]">
                  Upload Voice Message or Call Recording
                </p>
                <p className="text-xs text-[#1E293B]/60 mt-1">
                  Supports MP3, WAV, M4A, OGG, WEBM — Drag & drop or click to browse
                </p>
              </div>

              {/* Audio Player & Transcription Progress */}
              {audioPreviewUrl && (
                <div className="rounded-2xl bg-[#F2FBF7]/70 border border-[#059669]/15 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1E293B] truncate">
                      {audioFileName}
                    </span>
                    {isTranscribingAudio && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] shrink-0">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        {audioStatus} {audioProgress > 0 ? `(${audioProgress}%)` : ''}
                      </span>
                    )}
                  </div>
                  <audio controls src={audioPreviewUrl} className="w-full h-10" />
                  {isTranscribingAudio && (
                    <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-[#059669]/15">
                      <div
                        className="h-full bg-[#059669] transition-all duration-300"
                        style={{ width: `${audioProgress}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Or Record Live Mic */}
              <div className="rounded-2xl bg-[#F2FBF7] border border-[#059669]/15 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-[#1E293B] text-sm">
                    Or Record Live Voice / Call
                  </h3>
                  <p className="text-xs text-[#1E293B]/65 mt-0.5">
                    Put a suspicious phone call on speaker and listen live.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer shrink-0 ${
                    isRecording
                      ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                      : 'bg-[#059669] hover:bg-[#10B981] text-white shadow-sm'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <MicOff className="w-4 h-4" /> Stop Listening
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" /> Start Microphone
                    </>
                  )}
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="voice-transcript" className="text-sm font-bold text-[#1E293B]">
                    Voice Transcript
                  </label>
                  {voiceText && (
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceText('');
                        setAudioFileName(null);
                        if (audioPreviewUrl) {
                          URL.revokeObjectURL(audioPreviewUrl);
                          setAudioPreviewUrl(null);
                        }
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E293B]/55 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Clear
                    </button>
                  )}
                </div>
                <textarea
                  id="voice-transcript"
                  rows={4}
                  value={voiceText}
                  onChange={(e) => setVoiceText(e.target.value)}
                  placeholder="Upload a voice message above, record live, or paste the spoken words here..."
                  className="w-full rounded-2xl bg-[#F2FBF7]/60 border border-[#059669]/20 focus:border-[#059669] focus:bg-white focus:outline-none p-4 text-base text-[#1E293B] placeholder:text-[#1E293B]/40"
                />
              </div>
            </div>
          )}

          {/* TAB 4: URL / LINK */}
          {activeTab === 'url' && (
            <div className="space-y-4">
              <label htmlFor="url-input" className="text-sm font-bold text-[#1E293B] block">
                Paste Suspicious Website Link (URL)
              </label>
              <input
                id="url-input"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Paste Link Here..."
                className="w-full rounded-2xl bg-[#F2FBF7]/60 border border-[#059669]/20 focus:border-[#059669] focus:bg-white focus:outline-none px-4 py-4 text-base text-[#1E293B] placeholder:text-[#1E293B]/40"
              />
              <p className="text-xs text-[#1E293B]/60">
                Checks for brand typosquatting (e.g., <code>paypa1</code> vs <code>paypal</code>),
                risky extensions (<code>.xyz</code>, <code>.top</code>, <code>.click</code>), URL
                shorteners, and hidden redirects — safely without visiting the site.
              </p>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="mt-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1-Click Demo Samples */}
          {activeTab !== 'screenshot' && tabSamples.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[#059669]/10">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1E293B]/55 mb-2.5">
                Quick 1-Click Test Examples
              </p>
              <div className="flex flex-wrap gap-2">
                {tabSamples.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      if (activeTab === 'text') setTextInput(sample.content);
                      else if (activeTab === 'url') setUrlInput(sample.content);
                      else if (activeTab === 'voice') setVoiceText(sample.content);
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F2FBF7] hover:bg-[#059669]/12 text-[#1E293B] text-xs font-semibold border border-[#059669]/15 transition-colors cursor-pointer"
                  >
                    <span>{sample.title}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        sample.tag.includes('Safe')
                          ? 'bg-[#059669]/15 text-[#059669]'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {sample.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Submit Action Button */}
          <div className="mt-7 flex justify-end">
            <button
              type="button"
              disabled={isScanningOcr || isTranscribingAudio}
              onClick={handleAnalyze}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#059669] hover:bg-[#10B981] disabled:opacity-50 text-white font-bold text-base shadow-lg shadow-[#059669]/25 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5" />
              Check Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
