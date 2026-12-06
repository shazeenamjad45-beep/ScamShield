export interface SampleItem {
  id: string;
  title: string;
  tag: string;
  source: 'text' | 'url' | 'voice';
  content: string;
}

export const DEMO_SAMPLES: SampleItem[] = [
  {
    id: 'bank-otp',
    title: 'Fake Bank OTP Alert',
    tag: 'High Risk',
    source: 'text',
    content:
      'URGENT: Your bank account has been temporarily blocked due to incomplete KYC. Verify immediately at http://hbl-kyc-verify.xyz or share your 6 digit OTP within 2 hours to avoid permanent closure.',
  },
  {
    id: 'whatsapp-job',
    title: 'WhatsApp Job Scam',
    tag: 'High Risk',
    source: 'text',
    content:
      'Hello! We are hiring part-time online workers. Earn $250 daily from home just by liking YouTube videos. Pay a small Rs 2,000 registration fee to unlock VIP tasks and withdraw today!',
  },
  {
    id: 'parcel-scam',
    title: 'Fake DHL Parcel Link',
    tag: 'High Risk',
    source: 'text',
    content:
      'DHL Express: Your parcel is held at customs due to incomplete address. Pay the $2.99 customs fee immediately at http://dhl-customs-pay.top or your package will be returned.',
  },
  {
    id: 'safe-msg',
    title: 'Safe Family / OTP Message',
    tag: 'Safe',
    source: 'text',
    content:
      'Your OTP for login is 482910. Never share this code with anyone, including bank staff. If you did not request this, simply ignore this message.',
  },
  {
    id: 'phishing-url',
    title: 'Fake PayPal Lookalike Link',
    tag: 'Phishing URL',
    source: 'url',
    content: 'http://paypa1-secure-verify.xyz/login/confirm-account',
  },
  {
    id: 'safe-url',
    title: 'Official PayPal Link',
    tag: 'Safe URL',
    source: 'url',
    content: 'https://www.paypal.com',
  },
  {
    id: 'voice-scam',
    title: 'Fake Emergency Call Transcript',
    tag: 'Voice Scam',
    source: 'voice',
    content:
      'Hi Mom, I dropped my phone in water and this is my new temporary number. Please do not call because my mic is broken. Can you transfer $450 urgently for a bill right now? Do not tell Dad yet.',
  },
];
