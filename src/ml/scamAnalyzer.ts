import modelData from './model.json';
import { analyzeUrls, UrlFinding } from './urlAnalyzer';
import { scanRedFlags, RedFlag } from './signalEngine';
import {
  CATEGORY_LABELS,
  Language,
  ScamCategory,
  Verdict,
  getExplanationAndSteps,
} from './explainer';

export type InputSource = 'text' | 'screenshot' | 'voice' | 'url';

export interface ScanResult {
  id: string;
  createdAt: string;
  source: InputSource;
  originalText: string;
  verdict: Verdict;
  riskScore: number; // 0-100
  mlProbability: number; // 0-100
  category: ScamCategory;
  categoryLabel: string;
  urlFindings: UrlFinding[];
  redFlags: RedFlag[];
  topMatchedTerms: { term: string; weight: number }[];
  summary: string;
  nextSteps: string[];
}

// Build fast lookup maps once at startup
const vocabIndex = new Map<string, number>();
modelData.vocab.forEach((tok: string, idx: number) => {
  vocabIndex.set(tok, idx);
});

function tokenize(rawText: string): string[] {
  const normalized = rawText
    .toLowerCase()
    .replace(/https?:\/\/[^\s]+|www\.[^\s]+/g, ' __url__ ')
    .replace(/\b\d{4,6}\b/g, ' __code__ ')
    .replace(/(?:\$|rs\.?|pkr|inr|£|€)\s?\d[\d,.]*/gi, ' __money__ ')
    .replace(/\b\d+\s?(?:hours?|hrs?|mins?|minutes?|days?)\b/gi, ' __time_pressure__ ')
    .replace(/[^a-z0-9_\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return [];
  const words = normalized.split(' ').filter((w) => w.length > 1);
  const tokens = [...words];
  for (let i = 0; i < words.length - 1; i++) {
    tokens.push(`${words[i]}_${words[i + 1]}`);
  }
  return tokens;
}

function sigmoid(z: number): number {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

function runLocalML(text: string): {
  mlProbability: number;
  predictedCategory: ScamCategory;
  topMatchedTerms: { term: string; weight: number }[];
} {
  const tokens = tokenize(text);
  const counts = new Map<number, number>();
  for (const tok of tokens) {
    const idx = vocabIndex.get(tok);
    if (idx !== undefined) {
      counts.set(idx, (counts.get(idx) || 0) + 1);
    }
  }

  // TF-IDF with L2 normalization
  const vec: [number, number][] = [];
  let normSq = 0;
  for (const [idx, count] of counts.entries()) {
    const tfidf = (1 + Math.log(count)) * modelData.idf[idx];
    vec.push([idx, tfidf]);
    normSq += tfidf * tfidf;
  }
  const norm = Math.sqrt(normSq) || 1;
  for (let i = 0; i < vec.length; i++) {
    vec[i][1] /= norm;
  }

  // 1. Logistic Regression binary probability
  let z = modelData.logistic.bias;
  const contributions: { term: string; weight: number }[] = [];
  for (const [idx, val] of vec) {
    const w = modelData.logistic.weights[idx];
    z += w * val;
    if (w > 0.15) {
      contributions.push({
        term: modelData.vocab[idx].replace(/_/g, ' '),
        weight: Number((w * val).toFixed(3)),
      });
    }
  }
  const prob = sigmoid(z);

  // 2. Multinomial Naive Bayes category prediction
  const categories = modelData.naiveBayes.categories as ScamCategory[];
  const priors = modelData.naiveBayes.priors as Record<string, number>;
  const logProbs = modelData.naiveBayes.logProbs as Record<string, number[]>;

  let bestCat: ScamCategory = 'safe';
  let bestScore = -Infinity;
  for (const c of categories) {
    let score = priors[c];
    for (const tok of tokens) {
      const idx = vocabIndex.get(tok);
      if (idx !== undefined) {
        score += logProbs[c][idx];
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCat = c;
    }
  }

  contributions.sort((a, b) => b.weight - a.weight);

  return {
    mlProbability: Math.round(prob * 100),
    predictedCategory: bestCat,
    topMatchedTerms: contributions.slice(0, 6),
  };
}

export function analyzeContent(
  rawText: string,
  source: InputSource,
  lang: Language = 'en'
): ScanResult {
  const cleanText = rawText.trim();
  const ml = runLocalML(cleanText);
  const { findings: urlFindings, maxUrlRisk } = analyzeUrls(cleanText);
  const { redFlags, signalScore, isSafeOtpReminder } = scanRedFlags(cleanText);

  // Hybrid ensemble scoring (ML + Phishing URL Engine + Psychology Signal Engine)
  let combinedScore = 0;
  if (source === 'url') {
    // URL-only scan prioritizes the URL Phishing Inspector
    combinedScore = Math.round(maxUrlRisk * 0.78 + ml.mlProbability * 0.22);
  } else {
    combinedScore = Math.round(
      ml.mlProbability * 0.52 + signalScore * 0.28 + maxUrlRisk * 0.2
    );

    // High-confidence overrides for unambiguous threats
    if (maxUrlRisk >= 65) {
      combinedScore = Math.max(combinedScore, Math.min(98, maxUrlRisk + 12));
    }
    if (signalScore >= 40 && ml.mlProbability >= 55) {
      combinedScore = Math.max(combinedScore, 84);
    }
    if (redFlags.some((f) => f.id === 'otp_request' || f.id === 'arrest_legal_threat')) {
      combinedScore = Math.max(combinedScore, 88);
    }
    // Protect genuine "Never share your OTP" bank alerts from false alarms
    if (isSafeOtpReminder && redFlags.length === 0 && maxUrlRisk === 0) {
      combinedScore = Math.min(combinedScore, 18);
    }
  }

  const riskScore = Math.max(2, Math.min(99, combinedScore));
  const verdict: Verdict =
    riskScore >= 68 ? 'SCAM' : riskScore >= 38 ? 'RISKY' : 'SAFE';

  // Determine final category
  let finalCategory: ScamCategory = ml.predictedCategory;
  if (verdict === 'SAFE') {
    finalCategory = 'safe';
  } else if (finalCategory === 'safe') {
    if (maxUrlRisk >= 45) finalCategory = 'phishing_link';
    else if (redFlags.some((r) => r.id === 'otp_request' || r.id === 'account_blocked_threat'))
      finalCategory = 'bank_otp';
    else if (redFlags.some((r) => r.id === 'easy_daily_money')) finalCategory = 'job_scam';
    else if (redFlags.some((r) => r.id === 'fake_prize')) finalCategory = 'prize_lottery';
    else if (redFlags.some((r) => r.category === 'impersonation')) finalCategory = 'impersonation';
    else finalCategory = 'phishing_link';
  }

  const impersonatedBrand = urlFindings.find((u) => u.impersonatedBrand)?.impersonatedBrand;
  const { summary, nextSteps } = getExplanationAndSteps(
    verdict,
    finalCategory,
    lang,
    impersonatedBrand
  );

  return {
    id: `scan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    source,
    originalText: cleanText,
    verdict,
    riskScore,
    mlProbability: ml.mlProbability,
    category: finalCategory,
    categoryLabel: CATEGORY_LABELS[finalCategory][lang],
    urlFindings,
    redFlags,
    topMatchedTerms: ml.topMatchedTerms,
    summary,
    nextSteps,
  };
}

export const MODEL_METRICS = modelData.metrics;
export const MODEL_META = {
  version: modelData.version,
  trainedAt: modelData.trainedAt,
  algorithm: modelData.algorithm,
};
