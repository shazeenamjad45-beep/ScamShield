import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Volume2,
  VolumeX,
  Share2,
  Check,
  RotateCcw,
  Link2,
  Cpu,
  Flag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ScanResult } from '../ml/scamAnalyzer';
import {
  CATEGORY_LABELS,
  buildFamilyShareText,
  getExplanationAndSteps,
} from '../ml/explainer';

function highlightMessage(text: string, phrases: string[]): React.ReactNode {
  const cleanPhrases = Array.from(
    new Set(phrases.map((p) => p.trim()).filter((p) => p.length >= 3))
  ).sort((a, b) => b.length - a.length);

  if (cleanPhrases.length === 0) return text;

  const escaped = cleanPhrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isHit = cleanPhrases.some((p) => p.toLowerCase() === part.toLowerCase());
    if (!isHit) return <React.Fragment key={idx}>{part}</React.Fragment>;
    return (
      <mark
        key={idx}
        className="bg-red-100 text-red-800 font-semibold px-1 py-0.5 rounded border-b-2 border-red-400"
      >
        {part}
      </mark>
    );
  });
}

export const ResultPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { getScanById, language } = useApp();

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  const stateResult = (location.state as { result?: ScanResult } | null)?.result;
  const scan = stateResult || (id ? getScanById(id) : undefined);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Recompute localized explanation whenever user toggles language in Navbar
  const localized = useMemo(() => {
    if (!scan) return null;
    const impersonatedBrand = scan.urlFindings.find((u) => u.impersonatedBrand)?.impersonatedBrand;
    const { summary, nextSteps } = getExplanationAndSteps(
      scan.verdict,
      scan.category,
      language,
      impersonatedBrand
    );
    return {
      summary,
      nextSteps,
      categoryLabel: CATEGORY_LABELS[scan.category][language],
    };
  }, [scan, language]);

  if (!scan || !localized) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <h2 className="text-2xl font-bold text-[#1E293B]">Scan Result Not Found</h2>
        <p className="text-sm text-[#1E293B]/65 mt-2">
          Start a new scan to check a suspicious message, screenshot, voice note, or link.
        </p>
        <button
          type="button"
          onClick={() => navigate('/scan')}
          className="mt-5 px-6 py-3 rounded-xl bg-[#059669] hover:bg-[#10B981] text-white font-bold cursor-pointer"
        >
          Go to Scanner
        </button>
      </div>
    );
  }

  const isScam = scan.verdict === 'SCAM';
  const isRisky = scan.verdict === 'RISKY';

  const verdictStyle = isScam
    ? {
        bg: 'bg-red-50',
        border: 'border-red-200',
        badge: 'bg-red-600 text-white',
        text: 'text-red-800',
        ring: '#DC2626',
        title: 'HIGH RISK — LIKELY SCAM',
        Icon: ShieldAlert,
      }
    : isRisky
    ? {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        badge: 'bg-amber-500 text-white',
        text: 'text-amber-900',
        ring: '#D97706',
        title: 'BE CAREFUL — SUSPICIOUS',
        Icon: AlertTriangle,
      }
    : {
        bg: 'bg-[#F2FBF7]',
        border: 'border-[#059669]/25',
        badge: 'bg-[#059669] text-white',
        text: 'text-[#059669]',
        ring: '#059669',
        title: 'LIKELY SAFE — NO SCAM FOUND',
        Icon: ShieldCheck,
      };

  const VerdictIcon = verdictStyle.Icon;

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const speechText = `${verdictStyle.title}. Risk score is ${scan.riskScore} percent. ${
      localized.summary
    } What to do next: ${localized.nextSteps.join(' ')}`;
    const utter = new SpeechSynthesisUtterance(speechText);
    utter.rate = 0.94;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleShare = async () => {
    const shareText = buildFamilyShareText(
      scan.verdict,
      scan.riskScore,
      localized.categoryLabel,
      localized.summary
    );
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      // fallback
    }
  };

  const highlightPhrases = [
    ...scan.redFlags.map((r) => r.matchedText),
    ...scan.urlFindings.filter((u) => u.riskScore >= 35).map((u) => u.url),
  ];

  // SVG Gauge math
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scan.riskScore / 100) * circumference;

  return (
    <div className="min-h-[calc(100vh-140px)] bg-gradient-to-b from-[#F2FBF7] to-white py-10 sm:py-12 animate-fade-up">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/scan')}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#1E293B]/75 hover:text-[#059669] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Scanner
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#059669]/20 hover:border-[#059669] text-xs font-bold text-[#1E293B] transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#059669]" />
                  Copied Family Warning!
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-[#059669]" />
                  Share Warning with Family
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('/scan')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#10B981] text-white text-xs font-bold transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Scan Another
            </button>
          </div>
        </div>

        {/* Verdict Hero Card */}
        <div className={`rounded-3xl p-6 sm:p-8 border-2 ${verdictStyle.bg} ${verdictStyle.border} shadow-lg`}>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Circular Risk Gauge */}
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center bg-white rounded-full shadow-sm">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="9"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={verdictStyle.ring}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-[#1E293B] leading-none">
                  {scan.riskScore}%
                </span>
                <span className="text-[10px] font-bold uppercase text-[#1E293B]/55 mt-0.5">
                  Risk
                </span>
              </div>
            </div>

            {/* Verdict Summary */}
            <div className="flex-1 text-center sm:text-left space-y-2.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold tracking-wide ${verdictStyle.badge}`}
                >
                  <VerdictIcon className="w-4 h-4" />
                  {verdictStyle.title}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/90 text-[#1E293B] text-xs font-bold border border-[#1E293B]/10">
                  {localized.categoryLabel}
                </span>
              </div>

              <p className="text-base sm:text-lg font-medium text-[#1E293B] leading-relaxed">
                {localized.summary}
              </p>

              {/* Listen Aloud CTA */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleSpeak}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F2FBF7] text-[#059669] font-bold text-sm border border-[#059669]/25 shadow-xs transition-all cursor-pointer"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-4 h-4 text-red-600" />
                      Stop Voice Readout
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      Listen Aloud
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* What To Do Next (3 Action Steps) */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#059669]/15 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#1E293B] mb-4">
            What You Should Do Next
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {localized.nextSteps.map((step, i) => (
              <div
                key={i}
                className="rounded-2xl bg-[#F2FBF7]/80 border border-[#059669]/15 p-4 flex flex-col gap-2"
              >
                <span className="w-7 h-7 rounded-lg bg-[#059669] text-white font-extrabold text-xs flex items-center justify-center">
                  {i + 1}
                </span>
                <p className="text-sm font-medium text-[#1E293B] leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Highlighted Checked Content */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#059669]/15 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#1E293B]">
              Checked Message (Red Flags Highlighted)
            </h2>
            <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-lg bg-[#F2FBF7] text-[#059669]">
              Source: {scan.source}
            </span>
          </div>
          <div className="rounded-2xl bg-[#F2FBF7]/50 border border-[#059669]/12 p-4 text-sm sm:text-base text-[#1E293B] leading-relaxed whitespace-pre-wrap break-words">
            {highlightMessage(scan.originalText, highlightPhrases)}
          </div>
        </div>

        {/* Technical Breakdown (ML + URL + Psychological Red Flags) */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Detected Red Flags */}
          <div className="bg-white rounded-3xl p-6 border border-[#059669]/15 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Flag className="w-5 h-5 text-[#059669]" />
              <h3 className="text-base font-extrabold text-[#1E293B]">
                Detected Scam Tricks ({scan.redFlags.length})
              </h3>
            </div>
            {scan.redFlags.length === 0 ? (
              <p className="text-sm text-[#1E293B]/65">
                No urgent panic phrases, OTP demands, or money-trap triggers were detected.
              </p>
            ) : (
              <ul className="space-y-3">
                {scan.redFlags.map((flag) => (
                  <li
                    key={flag.id}
                    className="rounded-xl p-3.5 bg-[#F2FBF7]/60 border border-[#059669]/12"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#1E293B]">{flag.label}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          flag.severity === 'high'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {flag.severity}
                      </span>
                    </div>
                    <p className="text-xs text-[#1E293B]/70 mt-1">{flag.explanation}</p>
                    <p className="text-xs font-mono text-red-700 mt-1.5">
                      Matched: “{flag.matchedText}”
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* ML & Link Inspector Card */}
          <div className="bg-white rounded-3xl p-6 border border-[#059669]/15 shadow-sm space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Cpu className="w-5 h-5 text-[#059669]" />
                <h3 className="text-base font-extrabold text-[#1E293B]">
                  Scam Detection Score
                </h3>
              </div>
              <div className="rounded-xl bg-[#F2FBF7] p-4 border border-[#059669]/15 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#1E293B]/75">
                    Pattern Match Confidence
                  </span>
                  <span className="font-extrabold text-[#059669]">{scan.mlProbability}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white overflow-hidden">
                  <div
                    className="h-full bg-[#059669] rounded-full transition-all"
                    style={{ width: `${scan.mlProbability}%` }}
                  />
                </div>
                {scan.topMatchedTerms.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[11px] font-bold uppercase text-[#1E293B]/55 mb-1.5">
                      Suspicious Keywords Found
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {scan.topMatchedTerms.map((t) => (
                        <span
                          key={t.term}
                          className="px-2 py-0.5 rounded-md bg-white text-xs font-semibold text-[#1E293B] border border-[#059669]/20"
                        >
                          {t.term}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* URL Inspector Findings */}
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <Link2 className="w-5 h-5 text-[#059669]" />
                <h3 className="text-base font-extrabold text-[#1E293B]">
                  Link Phishing Inspector ({scan.urlFindings.length})
                </h3>
              </div>
              {scan.urlFindings.length === 0 ? (
                <p className="text-sm text-[#1E293B]/65">No website links found in this message.</p>
              ) : (
                <div className="space-y-2.5">
                  {scan.urlFindings.map((u) => (
                    <div
                      key={u.url}
                      className="rounded-xl p-3.5 bg-[#F2FBF7]/60 border border-[#059669]/15 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-[#1E293B] truncate">
                          {u.domain}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            u.riskScore >= 50
                              ? 'bg-red-100 text-red-700'
                              : u.riskScore >= 25
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#059669]/15 text-[#059669]'
                          }`}
                        >
                          {u.riskScore}% Risk
                        </span>
                      </div>
                      <ul className="list-disc list-inside text-xs text-[#1E293B]/75 space-y-0.5">
                        {u.reasons.map((r, idx) => (
                          <li key={idx}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
