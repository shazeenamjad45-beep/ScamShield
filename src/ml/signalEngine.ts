export interface RedFlag {
  id: string;
  label: string;
  category: 'urgency' | 'secret_theft' | 'money_trap' | 'impersonation' | 'too_good';
  severity: 'high' | 'medium';
  matchedText: string;
  explanation: string;
}

interface PatternRule {
  id: string;
  label: string;
  category: RedFlag['category'];
  severity: RedFlag['severity'];
  regex: RegExp;
  weight: number;
  explanation: string;
  safeGuard?: RegExp; // If safeGuard matches the message, skip this rule (e.g., "never share OTP")
}

const RULES: PatternRule[] = [
  {
    id: 'otp_request',
    label: 'Asking for OTP / PIN / CVV',
    category: 'secret_theft',
    severity: 'high',
    regex: /\b(?:share|send|reply\s+with|read\s+me|provide|enter|forward|tell\s+us)\b[^.!?\n]{0,40}\b(?:otp|pin|mpin|cvv|passcode|verification\s+code|security\s+code|6\s*digit\s*code|4\s*digit\s*pin|password)\b/gi,
    weight: 45,
    explanation: 'Real banks and officials NEVER ask you to share an OTP, PIN, or CVV.',
    safeGuard: /\b(?:never\s+share|do\s+not\s+share|don't\s+share|never\s+ask)\b/i,
  },
  {
    id: 'account_blocked_threat',
    label: 'Account Blocked / Suspended Threat',
    category: 'urgency',
    severity: 'high',
    regex: /\b(?:account|card|wallet|whatsapp|access|membership)\s+(?:has\s+been\s+|is\s+|will\s+be\s+)?(?:blocked|suspended|locked|frozen|deactivated|closed|deleted|restricted)\b/gi,
    weight: 28,
    explanation: 'Scammers try to panic you with fake account suspension threats.',
  },
  {
    id: 'time_pressure',
    label: 'Extreme Time Pressure',
    category: 'urgency',
    severity: 'medium',
    regex: /\b(?:within\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)|immediately|right\s+now|urgent|final\s+notice|final\s+warning|expires?\s+(?:today|tonight|in\s+\d+)|before\s+midnight)\b/gi,
    weight: 18,
    explanation: 'Rushing you so you act before checking with family.',
  },
  {
    id: 'arrest_legal_threat',
    label: 'Fake Arrest / Legal Action Threat',
    category: 'impersonation',
    severity: 'high',
    regex: /\b(?:arrest\s+warrant|warrant\s+(?:has\s+been\s+)?issued|police\s+arrest|face\s+arrest|deportation|legal\s+action|jail|money\s+laundering|cyber\s+crime\s+notice)\b/gi,
    weight: 42,
    explanation: 'Real police and tax offices never threaten arrest by SMS or ask for instant payment.',
  },
  {
    id: 'gift_card_crypto',
    label: 'Gift Card / Crypto / Wire Demand',
    category: 'money_trap',
    severity: 'high',
    regex: /\b(?:gift\s+cards?|apple\s+gift|google\s+play\s+card|bitcoin|usdt|crypto|western\s+union|moneygram|wire\s+transfer|prepaid\s+debit)\b/gi,
    weight: 38,
    explanation: 'Scammers demand gift cards or crypto because the money cannot be traced back.',
  },
  {
    id: 'upfront_fee',
    label: 'Upfront Fee / Processing Charge',
    category: 'money_trap',
    severity: 'high',
    regex: /\b(?:processing\s+fee|registration\s+(?:fee|tax)|clearance\s+(?:fee|charge|bond)|customs\s+(?:fee|tax|duty)|redelivery\s+(?:fee|charge)|security\s+deposit|tax\s+fee|activation\s+fee|recharge\s+(?:rs|pkr|\$))\b/gi,
    weight: 34,
    explanation: 'Asking for a small upfront fee to unlock a prize, job, or parcel is a classic scam.',
  },
  {
    id: 'easy_daily_money',
    label: 'Too-Good-To-Be-True Daily Income',
    category: 'too_good',
    severity: 'high',
    regex: /\b(?:earn\s+(?:\$|rs\.?|pkr|£)\s*\d[\d,]*(?:\s*(?:to|-)\s*(?:\$|rs\.?|pkr|£)?\s*\d[\d,]*)?\s*(?:daily|per\s+day|\/day|weekly|per\s+hour)|liking\s+(?:youtube|tiktok|instagram)|vip\s+tasks?|guaranteed\s+income)\b/gi,
    weight: 38,
    explanation: 'Promises of high daily pay for simple phone tasks are fake job traps.',
  },
  {
    id: 'fake_prize',
    label: 'Unexpected Lottery / Prize Win',
    category: 'too_good',
    severity: 'high',
    regex: /\b(?:congratulations!?\s+you(?:'ve|\s+have)?\s+won|lucky\s+(?:draw|winner)|won\s+(?:rs\.?|pkr|\$|£)\s*\d[\d,]*|free\s+iphone|unclaimed\s+inheritance|mega\s+lottery|cash\s+prize)\b/gi,
    weight: 36,
    explanation: 'You cannot win a lottery or giveaway you never entered.',
  },
  {
    id: 'secrecy_impersonation',
    label: 'Secret / "New Number" Family Trap',
    category: 'impersonation',
    severity: 'high',
    regex: /\b(?:do\s+not\s+call|don't\s+call|do\s+not\s+tell\s+(?:anyone|mom|dad)|keep\s+this\s+confidential|new\s+temporary\s+number|dropped\s+my\s+phone|friend'?s\s+whatsapp|my\s+mic\s+is\s+broken)\b/gi,
    weight: 38,
    explanation: 'Scammers pretend to be a family member with a "broken phone" so you cannot hear their real voice.',
  },
  {
    id: 'remote_access',
    label: 'Remote Screen Access Trap',
    category: 'secret_theft',
    severity: 'high',
    regex: /\b(?:anydesk|teamviewer|remote\s+access|download\s+the\s+update\s+from|apk\s+update)\b/gi,
    weight: 42,
    explanation: 'Never install remote-control apps for strangers — they can empty your bank account.',
  },
  {
    id: 'kyc_verify_link',
    label: 'Urgent KYC / Click Link Verification',
    category: 'urgency',
    severity: 'medium',
    regex: /\b(?:incomplete\s+kyc|pending\s+kyc|update\s+your\s+(?:kyc|pan|aadhaar|cnic|billing|card)|verify\s+immediately|click\s+here\s+to\s+verify)\b/gi,
    weight: 26,
    explanation: 'Banks do not ask you to update KYC through random SMS or WhatsApp links.',
  },
];

export function scanRedFlags(text: string): {
  redFlags: RedFlag[];
  signalScore: number;
  isSafeOtpReminder: boolean;
} {
  const redFlags: RedFlag[] = [];
  let totalWeight = 0;

  const isSafeOtpReminder =
    /\b(?:never\s+share|do\s+not\s+share|don't\s+share|never\s+ask)\b/i.test(text) &&
    !/https?:\/\/|www\.|\.(?:xyz|top|click|buzz|work|loan)/i.test(text);

  for (const rule of RULES) {
    if (rule.safeGuard && rule.safeGuard.test(text)) {
      continue;
    }
    const matches = text.match(rule.regex);
    if (matches && matches.length > 0) {
      totalWeight += rule.weight;
      redFlags.push({
        id: rule.id,
        label: rule.label,
        category: rule.category,
        severity: rule.severity,
        matchedText: matches[0].trim(),
        explanation: rule.explanation,
      });
    }
  }

  return {
    redFlags,
    signalScore: Math.min(100, totalWeight),
    isSafeOtpReminder,
  };
}
