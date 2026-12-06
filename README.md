# 🛡️ ScamShield — In-Browser AI Scam Detector for Parents & Seniors

We built and launched **ScamShield**, a privacy-first, in-browser machine learning web application that protects parents, seniors, and families from everyday digital scams. Designed for the **ML Empowerment Build Challenge 4.0**, our team created a self-contained multimodal detection system that analyzes suspicious SMS/WhatsApp messages, screenshots, voice messages/calls, and phishing links in seconds — **running 100% inside the browser with zero external AI API keys and zero personal data leaving the user's device.**

---

## 👥 How Our Team Divided the Work

**ML & Security Engine Lead ([Kinza Khalid](https://github.com/Kinzakhalid593)):**
**Core Responsibilities:** Curated the 372-sample, 7-category scam & safe message dataset with a deterministic 80/20 stratified train/test split (294 train / 78 held-out test). Engineered the from-scratch **TF-IDF** vectorizer (1,850 unigram + bigram features with L2 normalization), **L2-Regularized Logistic Regression** binary scam classifier (94.87% accuracy, 100% scam recall, 96.15% F1-score), and **Multinomial Naive Bayes** 7-class category classifier. Built the **Levenshtein Edit-Distance** URL typosquatting inspector, psychological red-flag signal engine, plain-language senior explainer, and in-browser **Whisper Tiny (`Xenova/whisper-tiny.en`)** voice transcription pipeline (`ml/train_model.mjs`, `src/ml/*`).

**Frontend & Multimodal Scanner UI Lead ([Aima Azhar](https://github.com/Aima-Azhar)):**
**Core Responsibilities:** Designed and developed the Mint & Emerald **React 19 + TypeScript + Tailwind CSS** user interface. Built the minimal, zero-scroll Home screen, the 4-tab Multimodal Scanner Hub (Text/SMS, in-browser **Tesseract.js** Screenshot OCR with live progress, Voice Message upload + Live Microphone speech-to-text, and URL Phishing Checker), and the Analysis Result screen featuring an animated Risk Score gauge, inline red-flag phrase highlighting, **Listen Aloud** voice readout (Web Speech API), **Large Text** senior accessibility mode, and 1-click Family Warning sharing (`index.html`, `src/index.css`, `src/main.tsx`, `src/pages/HomePage.tsx`, `src/pages/ScannerPage.tsx`, `src/pages/ResultPage.tsx`).

**Authentication, Private History & Deployment Lead ([Shazeen Amjad](https://github.com/shazeenamjad45-beep)):**
**Core Responsibilities:** Implemented per-user **Sign Up** and **Sign In** authentication with Web Crypto **SHA-256** password hashing, isolated per-user confidential scan history storage, protected multi-page routing (`React Router`), the personal History dashboard with KPI summaries and verdict filters, responsive navigation bar, project build configuration, and **Vercel** cloud deployment routing (`src/context/AppContext.tsx`, `src/components/Navbar.tsx`, `src/pages/LoginPage.tsx`, `src/pages/SignupPage.tsx`, `src/pages/HistoryPage.tsx`, `src/App.tsx`, `vercel.json`, `vite.config.ts`).

---

## 🚀 Key Features & How It Works

* **Hybrid 3-Layer On-Device ML Engine (Zero API Keys):** Combines our trained TF-IDF + L2 Logistic Regression scam probability (52%), psychological Red-Flag Signal Scanner (28%), and Phishing URL Inspector (20%) to classify threats across 7 real-world scam categories (*Bank/OTP Theft, WhatsApp Job Scams, Fake Parcel/Customs, Prize/Lottery, Phishing Links, Family/Authority Impersonation, and Safe*).
* **Multimodal Input Support (Text, Screenshot, Voice & Links):** Users can paste SMS/WhatsApp messages, upload screenshots read in-browser via **Tesseract.js** OCR, upload voice notes (`.mp3`, `.wav`, `.m4a`, `.ogg`, `.webm`) transcribed in-browser via **Whisper Tiny** or record live calls via microphone, or inspect suspicious links safely without opening them.
* **Typosquatting & Phishing Link Inspector:** Uses **Levenshtein Edit Distance** and lookalike character normalization (`0 → o`, `1 → l`) to catch fake brand domains (e.g., `paypa1-secure-verify.xyz` impersonating PayPal), risky domain extensions (`.xyz`, `.top`, `.click`), URL shorteners, and raw IP links.
* **Senior-Friendly Verdict & Voice Guidance:** Translates complex security findings into a clear **SCAM / BE CAREFUL / LIKELY SAFE** verdict with a 2-sentence plain-English explanation, 3 actionable next steps, inline red-flag highlighting, a **Listen Aloud** voice button, **Large Text** toggle, and a **Share Warning with Family** button.
* **Confidential Per-User Accounts & Private History:** Every user signs into their own SHA-256 protected account with completely isolated scan history, KPI counters, verdict filters, and instant delete controls.

---

## 📊 Model Evaluation (Held-Out 20% Test Split)

| Metric | Score |
| :--- | :---: |
| **Test Accuracy** | **94.87%** |
| **Precision** | **92.59%** |
| **Scam Recall** | **100.00%** |
| **F1-Score** | **96.15%** |
| **7-Class Category Accuracy** | **87.18%** |
| **Dataset Split** | **80% Train (294) / 20% Test (78)** |

---

## 🎯 Final Outcome

A complete, fast, and accessible scam-protection web application that empowers parents, elders, and families to verify suspicious texts, screenshots, voice messages, and links in seconds — running **100% privately inside the browser** with real trained machine learning models and zero external API dependencies.

🌐 **Visit our live web application:** https://scam-shield-tawny-ten.vercel.app
