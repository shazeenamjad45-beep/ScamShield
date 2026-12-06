export type Language = 'en' | 'ur' | 'hi';

export type ScamCategory =
  | 'bank_otp'
  | 'job_scam'
  | 'parcel_scam'
  | 'prize_lottery'
  | 'phishing_link'
  | 'impersonation'
  | 'safe';

export type Verdict = 'SCAM' | 'RISKY' | 'SAFE';

export const CATEGORY_LABELS: Record<ScamCategory, Record<Language, string>> = {
  bank_otp: {
    en: 'Fake Bank / OTP Theft',
    ur: 'Jaali Bank / OTP Chori',
    hi: 'Nakli Bank / OTP Chori',
  },
  job_scam: {
    en: 'Fake Online / WhatsApp Job',
    ur: 'Jaali Online / WhatsApp Naukri',
    hi: 'Nakli Online / WhatsApp Naukri',
  },
  parcel_scam: {
    en: 'Fake Parcel / Delivery Fee',
    ur: 'Jaali Parcel / Delivery Fee',
    hi: 'Nakli Parcel / Delivery Fee',
  },
  prize_lottery: {
    en: 'Fake Prize / Lottery Trap',
    ur: 'Jaali Inam / Lottery Dhoka',
    hi: 'Nakli Inaam / Lottery Dhokha',
  },
  phishing_link: {
    en: 'Fake Website / Phishing Link',
    ur: 'Jaali Website / Phishing Link',
    hi: 'Nakli Website / Phishing Link',
  },
  impersonation: {
    en: 'Impersonation / Emergency Trap',
    ur: 'Jaali Rishtedar / Police Dhoka',
    hi: 'Nakli Rishtedar / Police Dhokha',
  },
  safe: {
    en: 'Normal / Safe Message',
    ur: 'Aam / Mehfooz Paigham',
    hi: 'Samanya / Surakshit Sandesh',
  },
};

export function getExplanationAndSteps(
  verdict: Verdict,
  category: ScamCategory,
  lang: Language,
  impersonatedBrand?: string
): { summary: string; nextSteps: string[] } {
  if (verdict === 'SAFE') {
    const safeMap: Record<Language, { summary: string; nextSteps: string[] }> = {
      en: {
        summary:
          'This message looks normal and does not show common scam tricks or dangerous links. Still, never share passwords, bank PINs, or OTP codes with anyone.',
        nextSteps: [
          'You can read or reply normally if you recognize the sender.',
          'Never share your bank PIN, CVV, or 6-digit OTP even with people you know.',
          'If they later ask for urgent money, call them directly on their saved number first.',
        ],
      },
      ur: {
        summary:
          'Yeh paigham aam aur mehfooz lagta hai aur is mein koi dhoka ya khatarnak link nahi mila. Phir bhi kabhi apna PIN ya OTP kisi ko na batayein.',
        nextSteps: [
          'Agar aap bhejne wale ko pehchantay hain to aam tareeqay se jawab dein.',
          'Kabhi bhi apna bank PIN, CVV ya 6-digit OTP kisi ke sath share na karein.',
          'Agar baad mein koi jaldi paisay mange to pehle unke purane number par call karein.',
        ],
      },
      hi: {
        summary:
          'Yeh sandesh samanya aur surakshit lagta hai, ismein koi dhokha ya khatarnak link nahi mila. Phir bhi kabhi apna PIN ya OTP kisi ko na batayein.',
        nextSteps: [
          'Yadi aap bhejne wale ko pehchante hain to samanya roop se jawab dein.',
          'Kabhi bhi apna bank PIN, CVV ya 6-ankon ka OTP kisi ko na dein.',
          'Agar baad mein koi turant paise mange to pehle unke saved number par call karein.',
        ],
      },
    };
    return safeMap[lang];
  }

  if (verdict === 'RISKY') {
    const riskyMap: Record<Language, { summary: string; nextSteps: string[] }> = {
      en: {
        summary:
          'This message has warning signs often used by scammers to rush or trick you. Pause and double-check with a family member before clicking anything or replying.',
        nextSteps: [
          'Do NOT click any links or download attachments yet.',
          'Show this message to a trusted family member or check the official app directly.',
          'Never send money, gift cards, or verification codes based on an unexpected message.',
        ],
      },
      ur: {
        summary:
          'Is paigham mein shak wale isharay hain jo aksar dhokay baaz istemal kartay hain. Kisi link par click karne ya jawab dene se pehle ghar walon se zaroor pooch lein.',
        nextSteps: [
          'Abhi kisi bhi link par click na karein aur na hi koi file download karein.',
          'Yeh paigham apne ghar ke kisi bharosay mand fard ko dikhayein.',
          'Bina tasdeeq ke kabhi paisay, gift card ya OTP code na bhejein.',
        ],
      },
      hi: {
        summary:
          'Is sandesh mein sandigdh sanket hain jo aksar thag istemal karte hain. Kisi link par click karne ya jawab dene se pehle parivar ke kisi sadasya se zaroor pooch lein.',
        nextSteps: [
          'Abhi kisi bhi link par click na karein aur koi file download na karein.',
          'Is sandesh ko apne parivar ke kisi bharosemand vyakti ko dikhayein.',
          'Bina jaanch kiye kabhi paise, gift card ya OTP code na bhejein.',
        ],
      },
    };
    return riskyMap[lang];
  }

  // SCAM explanations tailored by category
  const brandNote = impersonatedBrand
    ? ` It is pretending to be ${impersonatedBrand.toUpperCase()} using a fake website.`
    : '';

  const scamMap: Record<ScamCategory, Record<Language, { summary: string; nextSteps: string[] }>> = {
    bank_otp: {
      en: {
        summary: `This is a fake bank trap trying to scare you into handing over your password, PIN, or OTP code.${brandNote} Real banks will NEVER ask for your OTP or lock your account through a text link.`,
        nextSteps: [
          'Do NOT click any link and NEVER share your OTP, PIN, or card CVV.',
          'Block this number and delete the message right away.',
          'If you are worried about your bank, call the official number printed on the back of your bank card.',
        ],
      },
      ur: {
        summary:
          'Yeh ek jaali bank dhoka hai jo aap ko dara kar aap ka OTP, PIN ya bank details churana chahta hai. Asli bank kabhi SMS link se account band nahi karta aur na OTP mangta hai.',
        nextSteps: [
          'Kisi link par click NA karein aur apna OTP, PIN ya CVV bilkul mat batayein.',
          'Is number ko foran block karein aur paigham delete kar dein.',
          'Tasalli ke liye apne ATM card ke peechay likhay asli bank number par call karein.',
        ],
      },
      hi: {
        summary:
          'Yeh ek nakli bank dhokha hai jo aapko darakar aapka OTP, PIN ya bank details churana chahta hai. Asli bank kabhi SMS link se khata band nahi karta aur na OTP mangta hai.',
        nextSteps: [
          'Kisi link par click NA karein aur apna OTP, PIN ya CVV kabhi na batayein.',
          'Is number ko turant block karein aur sandesh delete kar dein.',
          'Jaankari ke liye apne ATM card ke peeche likhe asli bank number par call karein.',
        ],
      },
    },
    job_scam: {
      en: {
        summary:
          'This is a fake online job scam promising easy daily money for simple tasks like liking videos. Scammers eventually ask you to deposit your own money and then disappear.',
        nextSteps: [
          'Do NOT reply, join their WhatsApp/Telegram group, or pay any registration fee.',
          'Real companies never ask workers to deposit money to unlock salary or tasks.',
          'Block and report the sender on WhatsApp or SMS.',
        ],
      },
      ur: {
        summary:
          'Yeh ek jaali online naukri ka dhoka hai jo asaan kaam ke badlay rozana baray paisay ka lalach deta hai. Baad mein yeh aap se fees ya deposit mang kar bhaag jatay hain.',
        nextSteps: [
          'Jawab NA dein aur na hi unke WhatsApp ya Telegram group mein shamil hon.',
          'Asli company kabhi naukri ya salary ke liye pehle paisay jama nahi karwati.',
          'Is number ko foran block aur report kar dein.',
        ],
      },
      hi: {
        summary:
          'Yeh ek nakli online naukri ka dhokha hai jo aasan kaam ke badle rozana bade paise ka lalach deta hai. Baad mein ye aapse fees ya deposit mang kar bhaag jaate hain.',
        nextSteps: [
          'Jawab NA dein aur na hi unke WhatsApp ya Telegram group mein judein.',
          'Asli company kabhi naukri ya salary ke liye pehle paise jama nahi karwati.',
          'Is number ko turant block aur report kar dein.',
        ],
      },
    },
    parcel_scam: {
      en: {
        summary: `This is a fake delivery message trying to steal your bank card details using a small fake customs or address fee.${brandNote} Real couriers do not ask for card details over random links.`,
        nextSteps: [
          'Do NOT click the tracking link or enter your debit/credit card.',
          'If you actually ordered something, open the official shopping app (like Amazon or Daraz) directly to check.',
          'Delete this message and block the sender.',
        ],
      },
      ur: {
        summary:
          'Yeh ek jaali parcel/delivery paigham hai jo thori si fees ke bahanay aap ke bank card ki maloomat churana chahta hai. Asli courier random link par card details nahi mangta.',
        nextSteps: [
          'Tracking link par click NA karein aur apna ATM/debit card number mat dalein.',
          'Agar aap ne koi cheez mangwayi hai to seedha asli app khol kar check karein.',
          'Is paigham ko delete karein aur bhejne wale ko block karein.',
        ],
      },
      hi: {
        summary:
          'Yeh ek nakli parcel/delivery sandesh hai jo chhoti si fees ke bahane aapke bank card ki jaankari churana chahta hai. Asli courier random link par card details nahi mangta.',
        nextSteps: [
          'Tracking link par click NA karein aur apna debit/credit card number na dalein.',
          'Agar aapne kuch mangwaya hai to seedhe asli shopping app khol kar check karein.',
          'Is sandesh ko delete karein aur bhejne wale ko block karein.',
        ],
      },
    },
    prize_lottery: {
      en: {
        summary:
          'This is a fake prize or lottery scam designed to trick you into paying a "processing fee" or sharing bank details. You cannot win a contest or grant you never applied for.',
        nextSteps: [
          'Ignore the prize claim — never pay any fee, tax, or gift card to collect winnings.',
          'Do NOT send your ID card (CNIC/Passport) or bank details.',
          'Block the sender and warn family members if they received the same message.',
        ],
      },
      ur: {
        summary:
          'Yeh ek jaali inam ya lottery ka dhoka hai jo processing fee ke naam par aap se paisay lootna chahta hai. Aap koi aisi lottery nahi jeet saktay jis mein hissa hi na liya ho.',
        nextSteps: [
          'Inam lene ke liye kabhi koi fee, tax ya gift card mat bhejein.',
          'Apna CNIC, passport ya bank details bilkul share na karein.',
          'Bhejne wale ko block karein aur ghar walon ko bhi khabardar kar dein.',
        ],
      },
      hi: {
        summary:
          'Yeh ek nakli inaam ya lottery ka dhokha hai jo processing fee ke naam par aapse paise lootna chahta hai. Aap koi aisi lottery nahi jeet sakte jismein bhag hi na liya ho.',
        nextSteps: [
          'Inaam paane ke liye kabhi koi fee, tax ya gift card na bhejein.',
          'Apna ID card ya bank details bilkul share na karein.',
          'Bhejne wale ko block karein aur parivar ko bhi savdhan kar dein.',
        ],
      },
    },
    phishing_link: {
      en: {
        summary: `This message contains a fake lookalike website designed to steal your login password or card details.${brandNote} Scammers use fake billing or suspension alerts to make you click quickly.`,
        nextSteps: [
          'Do NOT open the link or type your email, password, or card number.',
          'If you use that service, open its official app or type the real website yourself.',
          'Mark the message as spam and delete it.',
        ],
      },
      ur: {
        summary:
          'Is paigham mein ek jaali website ka link hai jo aap ka password ya card churanay ke liye banaya gaya hai. Dhokay baaz bill ya account band honay ka darr dikha kar jaldi click karwatay hain.',
        nextSteps: [
          'Is link ko bilkul mat kholein aur apna password ya card number na likhein.',
          'Agar tasdeeq karni ho to khud asli app khol kar check karein.',
          'Is paigham ko spam mark karein aur delete kar dein.',
        ],
      },
      hi: {
        summary:
          'Is sandesh mein ek nakli website ka link hai jo aapka password ya card churane ke liye banaya gaya hai. Thag bill ya account band hone ka dar dikhakar turant click karwate hain.',
        nextSteps: [
          'Is link ko bilkul na kholein aur apna password ya card number na dalein.',
          'Agar jaanch karni ho to khud asli app khol kar dekhein.',
          'Is sandesh ko spam mark karein aur delete kar dein.',
        ],
      },
    },
    impersonation: {
      en: {
        summary:
          'This looks like a scammer pretending to be a family member, police officer, or boss in an emergency. They push you to send money quickly and tell you not to call or tell anyone.',
        nextSteps: [
          'STOP — do NOT transfer money, buy gift cards, or install remote-access apps.',
          'Call your real family member directly on their old saved phone number to verify.',
          'Real police and government offices never ask for gift cards, crypto, or instant transfers.',
        ],
      },
      ur: {
        summary:
          'Yeh koi dhokay baaz lagta hai jo aap ka rishtedar, police ya boss ban kar emergency ka bahana bana raha hai. Yeh jaldi paisay mangtay hain aur call karne ya kisi ko batane se roktay hain.',
        nextSteps: [
          'RUK JAYEIN — bilkul paisay transfer na karein aur na koi app install karein.',
          'Apne rishtedar ko unke purane saved number par khud call kar ke tasdeeq karein.',
          'Asli police ya hukumat kabhi phone par foran paisay ya gift card nahi mangti.',
        ],
      },
      hi: {
        summary:
          'Yeh koi thag lagta hai jo aapka rishtedar, police ya boss bankar emergency ka bahana bana raha hai. Ye turant paise mangte hain aur call karne ya kisi ko batane se mana karte hain.',
        nextSteps: [
          'RUK JAYEIN — bilkul paise transfer na karein aur koi app install na karein.',
          'Apne rishtedar ko unke purane saved number par khud call karke jaanch karein.',
          'Asli police ya sarkar kabhi phone par turant paise ya gift card nahi mangti.',
        ],
      },
    },
    safe: {
      en: {
        summary:
          'This message looks suspicious and shows patterns often found in scams. Please double-check with a family member before taking any action.',
        nextSteps: [
          'Do not click links or share personal details.',
          'Check with a trusted family member first.',
          'Block the sender if you do not recognize them.',
        ],
      },
      ur: {
        summary:
          'Yeh paigham mashkook lagta hai. Koi bhi qadam uthane se pehle ghar walon se zaroor pooch lein.',
        nextSteps: [
          'Kisi link par click na karein aur zati maloomat share na karein.',
          'Ghar ke kisi fard se zaroor mashwara karein.',
          'Anjaan number ko block kar dein.',
        ],
      },
      hi: {
        summary:
          'Yeh sandesh sandigdh lagta hai. Koi bhi kadam uthane se pehle parivar se zaroor pooch lein.',
        nextSteps: [
          'Kisi link par click na karein aur niji jaankari share na karein.',
          'Parivar ke kisi sadasya se salah lein.',
          'Anjaan number ko block kar dein.',
        ],
      },
    },
  };

  return scamMap[category][lang];
}

export function buildFamilyShareText(
  verdict: Verdict,
  riskScore: number,
  categoryLabel: string,
  summary: string
): string {
  const badge =
    verdict === 'SCAM'
      ? '🚨 SCAM ALERT'
      : verdict === 'RISKY'
      ? '⚠️ BE CAREFUL (RISKY)'
      : '✅ LIKELY SAFE';

  return [
    `${badge} — Checked with ScamShield`,
    `Risk Score: ${riskScore}% (${categoryLabel})`,
    '',
    `Summary: ${summary}`,
    '',
    'Tip: Never share OTPs, bank PINs, or click unknown links. Always verify by calling the real number directly.',
  ].join('\n');
}
