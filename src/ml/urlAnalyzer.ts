export interface UrlFinding {
  url: string;
  domain: string;
  riskScore: number; // 0-100
  reasons: string[];
  impersonatedBrand?: string;
}

const KNOWN_BRANDS = [
  'paypal',
  'amazon',
  'google',
  'apple',
  'microsoft',
  'netflix',
  'dhl',
  'fedex',
  'usps',
  'ups',
  'chase',
  'whatsapp',
  'facebook',
  'instagram',
  'linkedin',
  'dropbox',
  'spotify',
  'hbl',
  'ubl',
  'meezanbank',
  'jazzcash',
  'easypaisa',
  'sadapay',
  'nayapay',
  'hdfcbank',
  'wellsfargo',
  'bankofamerica',
  'royalmail',
  'daraz',
  'stripe',
];

const OFFICIAL_DOMAINS = new Set([
  'paypal.com',
  'amazon.com',
  'google.com',
  'apple.com',
  'microsoft.com',
  'netflix.com',
  'dhl.com',
  'fedex.com',
  'usps.com',
  'ups.com',
  'chase.com',
  'whatsapp.com',
  'facebook.com',
  'instagram.com',
  'linkedin.com',
  'dropbox.com',
  'spotify.com',
  'hbl.com',
  'ubldigital.com',
  'meezanbank.com',
  'jazzcash.com.pk',
  'easypaisa.com.pk',
  'sadapay.pk',
  'nayapay.com',
  'hdfcbank.com',
  'wellsfargo.com',
  'bankofamerica.com',
  'royalmail.com',
  'daraz.pk',
  'stripe.com',
]);

const RISKY_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'buzz',
  'work',
  'loan',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'win',
  'info',
  'vip',
  'shop',
  'icu',
  'live',
  'online',
]);

const SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'rb.gy',
  'cutt.ly',
  'is.gd',
  'shorturl.at',
  'ow.ly',
  'tiny.cc',
]);

const PHISH_KEYWORDS = [
  'verify',
  'login',
  'secure',
  'update',
  'kyc',
  'unlock',
  'billing',
  'refund',
  'claim',
  'free',
  'reward',
  'customs',
  'redeliver',
  'track',
  'pay',
  'suspend',
  'confirm',
  'account',
];

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeLookalikes(str: string): string {
  return str
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/@/g, 'a');
}

export function extractUrls(text: string): string[] {
  const regex = /(?:https?:\/\/|www\.)[^\s<>"')]+|\b(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly)\/[^\s<>"')]+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:xyz|top|click|buzz|work|loan|info|com|org|net|pk|in|co\.uk)(?:\/[^\s<>"')]*)?/gi;
  const matches = text.match(regex) || [];
  const cleaned = matches
    .map((u) => u.replace(/[.,;:!?]+$/, ''))
    .filter((u) => u.includes('.') && !u.includes('@'));
  return Array.from(new Set(cleaned));
}

export function analyzeUrls(text: string): {
  findings: UrlFinding[];
  maxUrlRisk: number;
} {
  const urls = extractUrls(text);
  const findings: UrlFinding[] = [];

  for (const rawUrl of urls) {
    const reasons: string[] = [];
    let risk = 0;
    let impersonatedBrand: string | undefined;

    const withProto = /^https?:\/\//i.test(rawUrl) ? rawUrl : `http://${rawUrl}`;
    let hostname = '';
    let pathname = '';
    try {
      const parsed = new URL(withProto);
      hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
      pathname = parsed.pathname.toLowerCase();
    } catch {
      hostname = rawUrl.toLowerCase().split('/')[0];
    }

    if (!hostname) continue;

    // Official domain check
    const parts = hostname.split('.');
    const rootDomain =
      parts.length >= 2 ? parts.slice(-2).join('.') : hostname;
    const isOfficial = OFFICIAL_DOMAINS.has(hostname) || OFFICIAL_DOMAINS.has(rootDomain);

    if (isOfficial) {
      findings.push({
        url: rawUrl,
        domain: hostname,
        riskScore: 5,
        reasons: ['Recognized official domain'],
      });
      continue;
    }

    // 1. Raw IP address URL
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
      risk += 65;
      reasons.push('Uses a raw IP address instead of a real company website name');
    }

    // 2. URL shortener hiding true destination
    if (SHORTENERS.has(hostname)) {
      risk += 45;
      reasons.push('Uses a shortened link that hides the real destination');
    }

    // 3. Risky cheap/scam TLD
    const tld = parts[parts.length - 1];
    if (RISKY_TLDS.has(tld)) {
      risk += 38;
      reasons.push(`Uses a high-risk domain ending (.${tld}) commonly used by scammers`);
    }

    // 4. Unencrypted HTTP
    if (rawUrl.toLowerCase().startsWith('http://')) {
      risk += 15;
      reasons.push('Not encrypted (uses http:// instead of secure https://)');
    }

    // 5. Too many hyphens or subdomains
    const hyphenCount = (hostname.match(/-/g) || []).length;
    if (hyphenCount >= 2) {
      risk += 22;
      reasons.push('Contains multiple dashes typical of fake lookalike websites');
    }
    if (parts.length >= 4) {
      risk += 20;
      reasons.push('Uses unusually many subdomains to disguise the true website');
    }

    // 6. Brand impersonation / Typosquatting check
    const domainCore = hostname.replace(/\.[a-z]{2,6}$/, '');
    const normalizedCore = normalizeLookalikes(domainCore);
    const domainTokens = domainCore.split(/[-.]/).filter((t) => t.length >= 3);

    for (const brand of KNOWN_BRANDS) {
      if (brand.length < 4 && !domainTokens.includes(brand)) continue;
      if (domainCore.includes(brand) || normalizedCore.includes(brand)) {
        impersonatedBrand = brand;
        risk += 45;
        reasons.push(`Pretends to be "${brand.toUpperCase()}" on an unofficial domain`);
        break;
      }
      // Edit distance check for typosquatting (e.g. paypa1, amaz0n, g00gle)
      for (const tok of domainTokens) {
        const normTok = normalizeLookalikes(tok);
        if (
          brand.length >= 5 &&
          (normTok === brand || levenshtein(normTok, brand) === 1)
        ) {
          impersonatedBrand = brand;
          risk += 50;
          reasons.push(`Lookalike spelling trap imitating "${brand.toUpperCase()}"`);
          break;
        }
      }
      if (impersonatedBrand) break;
    }

    // 7. Phishing action words in URL
    const fullCheck = `${hostname}${pathname}`;
    const matchedKeywords = PHISH_KEYWORDS.filter((kw) => fullCheck.includes(kw));
    if (matchedKeywords.length >= 1) {
      risk += Math.min(30, matchedKeywords.length * 14);
      reasons.push(`Contains suspicious link words (${matchedKeywords.slice(0, 3).join(', ')})`);
    }

    // 8. Credential trap '@'
    if (rawUrl.includes('@')) {
      risk += 50;
      reasons.push('Contains "@" symbol trick used to disguise real website');
    }

    const finalRisk = Math.min(100, risk);
    findings.push({
      url: rawUrl,
      domain: hostname,
      riskScore: finalRisk,
      reasons: reasons.length > 0 ? reasons : ['Unverified external link — check carefully before opening'],
      impersonatedBrand,
    });
  }

  const maxUrlRisk = findings.reduce((max, f) => Math.max(max, f.riskScore), 0);
  return { findings, maxUrlRisk };
}
