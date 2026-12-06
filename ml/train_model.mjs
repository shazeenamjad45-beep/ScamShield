import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Deterministic PRNG (Mulberry32) for reproducible 80/20 split
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tokenizer matching runtime inference exactly
export function tokenize(rawText) {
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

// Build rich, realistic dataset covering modern scams targeting parents & seniors + genuine safe messages
function buildDataset() {
  const rows = [];
  const add = (category, isScam, samples) => {
    for (const text of samples) {
      rows.push({ text, category, isScam });
    }
  };

  // 1. Bank & OTP Scams
  add('bank_otp', 1, [
    'URGENT: Your bank account has been temporarily blocked due to incomplete KYC. Verify immediately at http://secure-bank-kyc.xyz or lose access in 2 hours.',
    'Dear Customer, your ATM card is suspended. Share your 6 digit OTP with our verification officer on WhatsApp to reactivate now.',
    'HBL Alert: Unauthorized transaction of Rs 45,000 detected. If this was not you, click http://hbl-cancel-tx.top and enter your PIN to stop it.',
    'Your Chase bank account is locked due to suspicious login. Confirm your debit card number and CVV within 24 hours: http://chase-verify-login.click',
    'Alert from State Bank: Your mobile banking will expire today. Update your PAN and Aadhaar immediately via http://sbi-kyc-update.info',
    'Hi, I am calling from your bank fraud department. Someone tried to withdraw $900. Read me the 6 digit verification code sent to your phone right now.',
    'Your JazzCash account will be blocked in 1 hour. Send your MPIN and CNIC number to verify your wallet immediately.',
    'EasyPaisa Security Notice: Your account is under review. Reply with the OTP code you just received to keep your balance safe.',
    'Bank of America: Unusual sign-in attempt. Verify your identity immediately or your funds will be frozen: http://bofa-secure-check.xyz',
    'Dear User, your credit card limit has been suspended. Click here http://card-unlock-now.top and submit your card expiry and CVV.',
    'Warning: Your account has been flagged for illegal activity. Transfer your savings to our safe protection account immediately.',
    'Meezan Bank Notice: Biometric verification failed. Update your account details at http://meezan-verify.click within 3 hours.',
    'Your Wells Fargo online access is restricted. Log in immediately at http://wellsfarg0-alert.xyz to prevent permanent closure.',
    'Automated Bank Call: Press 1 to speak to an agent and confirm your 4 digit PIN to stop a pending wire transfer of $2,400.',
    'Final Reminder: Your debit card will be deactivated tonight. Share the OTP received on your registered number to cancel deactivation.',
    'HDFC Bank: Your NetBanking is suspended due to pending KYC. Click http://hdfc-kyc-fast.buzz to verify now.',
    'Security Alert: Your online banking password expired. Reset it immediately at http://mybank-reset-secure.work to avoid account freeze.',
    'Dear valued client, your account requires urgent verification. Reply with your full card number and security code.',
    'UBL Digital Alert: Suspicious purchase of PKR 85,000 approved. Click http://ubl-dispute.xyz to cancel and claim refund.',
    'Your PayPal account has been limited. Verify your billing address and card PIN within 12 hours at http://paypa1-resolution.xyz',
    'Important Bank Notice: We noticed a login from a new device. Call our helpline +1-800-555-0199 and provide your one time passcode.',
    'Your bank account is scheduled for closure today. Complete mandatory verification at http://verify-account-fast.loan immediately.',
    'SadaPay Alert: Your wallet is frozen due to unverified CNIC. Send your OTP code to our support agent to unlock.',
    'Urgent credit union notice: Confirm your account password and security PIN at http://cu-security-portal.top right away.',
    'Dear customer your ATM pin needs renewal today. Click http://atm-renew-bank.xyz and enter your old PIN to continue using card.',
    'Fraud Department Alert: A wire transfer of $1,500 is pending. Tell us the 6 digit SMS code immediately to reverse the charge.',
    'Your savings account has been put on hold. Verify your identity using this link http://bank-hold-release.click before midnight.',
    'Notice: Your mobile banking app is outdated and locked. Download the update from http://bank-apk-update.xyz immediately.',
    'Your credit card was charged $699 at Apple Store. Call immediately and share your verification code to cancel the order.',
    'Urgent KYC Alert: Your bank account will stop working tomorrow. Click bit.ly/kyc-fast-update and enter your login details.',
  ]);

  // 2. WhatsApp & Online Job Scams
  add('job_scam', 1, [
    'Hello! We are hiring part-time online workers. Earn $150 to $300 daily just by liking YouTube videos from home. Message us on WhatsApp now!',
    'Hi, I am a recruiter from Amazon HR. We have a flexible remote job paying Rs 5,000 per day for 30 minutes of simple phone tasks. Reply YES to start.',
    'Congratulations! Your resume was selected for a TikTok video liking job. Earn $200/day working from home. No experience needed. Contact Telegram @hr_tasks.',
    'Part-time job offer: Earn PKR 8,000 daily by rating hotel reviews on Google Maps. Just deposit Rs 2,000 registration fee to unlock VIP tasks.',
    'Dear candidate, we offer work from home data entry jobs paying $50 per hour. Pay a small refundable security deposit of $40 to receive your laptop.',
    'Easy daily income! Join our WhatsApp group and get paid Rs 500 for every 3 Instagram posts you like. Limited slots available today!',
    'Hello! My name is Sarah from Indeed Recruitment. We have an urgent remote position paying $400 daily. Age 22+. Reply to get your onboarding bonus.',
    'Make money from your mobile phone! Complete simple merchant order tasks and earn 30% commission instantly. Deposit $50 USDT to activate account.',
    'Urgent Hiring: Online product reviewer needed. Earn £180 per day working 1 hour from home. WhatsApp us immediately for instant payout.',
    'Welcome to our VIP earning platform! Recharge Rs 3,000 to unlock high paying daily tasks and withdraw Rs 12,000 the same evening.',
    'Hi, sorry to bother you. Are you looking for a side income? You can earn $100-$500 daily doing simple app optimization tasks on your phone.',
    'Work from home opportunity! Subscribe to 5 YouTube channels and receive Rs 1,000 instantly into your EasyPaisa or JazzCash account.',
    'We reviewed your profile on LinkedIn and selected you for a remote assistant role paying $3,500/week. Send your bank details for direct deposit setup.',
    'Daily cash payout job! Like and follow pages for 20 minutes a day and earn Rs 4,500 guaranteed. Click http://fast-earn-tasks.xyz to join.',
    'Remote job alert: Earn $250 daily by clicking ads and boosting store ratings. No interview required, instant start on Telegram.',
    'Hello dear, our digital marketing company pays $80/hour for simple home tasks. Upgrade to level 2 by sending $100 to withdraw your earnings.',
    'Earn money online without skills! Watch short videos and get paid daily via crypto or bank transfer. Join now at http://daily-job-vip.top',
    'Hiring immediately: Package reshipping assistant from home. Earn $2,800/month just receiving and forwarding parcels. Apply via WhatsApp.',
    'Great news! You are pre-approved for a high-paying part-time job. Pay a Rs 1,500 ID card processing fee to start earning today.',
    'Online typing job from home: Earn $500 weekly typing scanned pages. Registration fee of $25 required before first project assignment.',
    'Hi! Our HR team found your number. Earn $120 to $350 a day doing simple e-commerce product reviews in your spare time.',
    'Guaranteed income! Invest Rs 5,000 in our daily task app and receive Rs 1,200 profit every single day directly to your bank.',
    'YouTube Partner Hiring: Get paid Rs 300 per video liked. Message our receptionist on Telegram to claim your first Rs 900 reward.',
    'Looking for extra income? Earn $60/hour testing mobile apps from home. Just click http://app-tester-hire.click and pay $15 activation.',
    'Instant hiring for senior friendly work from home job. Earn $200 daily copying text. Send your ID photo and bank login to register.',
    'Hello, I am from Daraz / Amazon merchant support. Earn Rs 6,000 daily boosting product ratings. Reply 1 to get started.',
    'VIP Task Job: Your commission of $480 is ready! Deposit $120 tax fee first to release your salary withdrawal immediately.',
    'Simple phone job: Earn £250 daily liking social media posts. No experience needed, message on WhatsApp right now.',
    'Remote crypto assistant needed: Receive funds into your personal account and forward them for a 15% commission. Easy daily pay!',
    'Work 15 minutes a day from home and earn Rs 7,000 daily! Click http://work-home-cash.xyz to claim your free training.',
  ]);

  // 3. Parcel & Delivery Scams
  add('parcel_scam', 1, [
    'USPS Notice: Your package could not be delivered due to an incomplete address. Update your details within 24 hours at http://usps-redeliver-now.xyz',
    'DHL Express: Your parcel is held at customs. Pay the $2.99 clearance fee immediately at http://dhl-customs-pay.top or it will be returned.',
    'FedEx Delivery Alert: We attempted to deliver your package today. Confirm your address and pay Rs 250 redelivery fee at http://fedex-track-pk.click',
    'Your parcel has arrived at the warehouse but is missing a street number. Click http://track-parcel-info.xyz to reschedule delivery.',
    'Royal Mail: Your item has a £1.99 unpaid shipping fee. Pay now at http://royalmail-fee-pay.buzz to avoid return to sender.',
    'TCS Courier Alert: Your shipment is on hold due to wrong postal code. Update your address and debit card details at http://tcs-delivery-fix.xyz',
    'Pakistan Post Notice: Your international parcel is stuck in customs. Pay Rs 400 duty online at http://pakpost-customs.top today.',
    'UPS Alert: Delivery failed because nobody was home. Click http://ups-reschedule-box.click and enter your credit card to pay $1.50 fee.',
    'Final Notice: Your courier package will be destroyed in 12 hours if you do not confirm your shipping address at http://parcel-claim-now.xyz',
    'Amazon Delivery: Your order is delayed due to invalid address. Verify your billing card at http://amaz0n-delivery-fix.top immediately.',
    'Courier Service: You have an unclaimed parcel waiting at our depot. Click bit.ly/claim-my-parcel and pay a small handling fee.',
    'Canada Post: Your package is suspended due to missing house number. Update immediately at http://canpost-track.work',
    'Customs Department: Your overseas gift parcel contains valuables and requires a Rs 5,000 clearance charge before release.',
    'Delivery Notification: We could not deliver your parcel today. Reply Y and open http://redelivery-express.info to confirm your home address.',
    'FedEx Urgent: Action required on shipment #88492. Pay $3.00 customs tax at http://fedex-tax-pay.xyz within 6 hours.',
    'DHL Alert: Your package address is unreadable. Click http://dhl-address-update.click to verify your zip code and card.',
    'Post Office Alert: Your parcel was stopped at sorting center. Pay a small Rs 150 fee at http://post-release-now.xyz to receive it tomorrow.',
    'USPS Tracking: Your delivery is paused. Confirm your phone number and credit card at http://usps-tracking-fix.top immediately.',
    'Express Courier: Your package is waiting for customs verification. Click http://customs-verify-parcel.buzz to avoid legal penalty.',
    'Shipping Alert: Unpaid import duty of $4.50 on your delivery. Settle online at http://pay-shipping-duty.xyz right now.',
    'Your parcel could not be delivered. Please update your delivery address within 24 hours at http://my-parcel-track.click',
    'UPS Tracking Notice: Missing apartment number on package. Enter your card details for $1 verification at http://ups-verify-home.xyz',
    'Important Delivery Update: Your order from overseas is held. Transfer Rs 3,500 clearance fee to release it today.',
    'DPD Delivery: Sorry we missed you! Book a new slot and pay £1.45 fee at http://dpd-rebook-now.top',
    'Australia Post: Your parcel is on hold due to unpaid fee. Click http://auspost-pay-fee.xyz immediately.',
    'Final Delivery Warning: Parcel will be returned tonight unless you verify your address at http://track-express-now.work',
    'Courier Alert: Customs fee pending for your gift box. Pay via link http://gift-parcel-customs.xyz to get delivery today.',
    'Your delivery driver could not locate your address. Click http://fix-address-delivery.click and pay $2 redelivery charge.',
  ]);

  // 4. Prize, Lottery & Grant Scams
  add('prize_lottery', 1, [
    'CONGRATULATIONS! Your mobile number has won Rs 500,000 in the Jeeto Pakistan Lucky Draw! Call +92-300-5550192 to claim your prize now.',
    'You are our lucky winner of a brand new iPhone 16 Pro! Click http://claim-free-iphone.xyz and pay $2 shipping fee to receive your gift.',
    'Government Relief Grant: You have been approved for Rs 25,000 Benazir Income Support cash! Send your CNIC and Rs 500 processing fee to claim.',
    'Winner Alert! Your email won $1,000,000 in the International Mega Lottery. Reply with your full name, address, and bank account details.',
    'Congratulations! You won a $500 Amazon Gift Card in our anniversary giveaway. Claim before it expires in 10 minutes: http://free-gift-claim.top',
    'Lucky Winner! WhatsApp selected your number for a £50,000 cash reward. Contact our claims officer immediately to collect your check.',
    'You have won a free luxury vacation and $10,000 cash! Pay a small $50 tax clearance fee via gift card to unlock your winnings.',
    'Special Government Subsidy: Claim your $1,200 senior citizen relief check today! Enter your bank details at http://gov-grant-claim.click',
    'Congratulations dear customer, your SIM number won a brand new car! Deposit Rs 10,000 registration tax to receive delivery.',
    'You are today’s 1,000,000th visitor! Claim your free $1,000 Walmart voucher right now at http://walmart-reward-win.xyz',
    'Ehsaas Program Alert: Your Rs 35,000 relief fund is ready. Send Rs 1,000 verification charge to JazzCash 0301-5550188 to withdraw.',
    'Big Win! Your phone number was picked in the Dubai Mega Raffle for $250,000. Send a copy of your passport and transfer fee.',
    'Claim your unclaimed inheritance of $4.5 million from a distant relative. Reply urgently with your bank account number.',
    'Free Giveaway: Samsung is giving away 500 free phones today! Click http://samsung-free-win.buzz and enter your card for $1 verification.',
    'URGENT PRIZE NOTICE: You won Rs 200,000 cash prize! Share the 6 digit code sent to your phone to transfer the winning amount.',
    'Congratulations! You won a free $200 grocery gift card. Complete this quick survey and enter your credit card at http://grocery-win.top',
    'National Lottery Winner: Your ticket won £100,000! Pay £150 courier insurance fee to have your prize cheque delivered.',
    'Crypto Giveaway! Send 0.1 ETH to our official wallet and we will double your money and send 0.2 ETH back instantly!',
    'You have been selected for a free senior citizen cash bonus of $2,500. Claim immediately at http://senior-bonus-free.xyz',
    'Lucky Draw Result: You won a gold coin and Rs 150,000! Call our manager right now and keep this confidential.',
    'Final Notice to Claim Prize: Your $5,000 sweepstakes reward expires in 1 hour. Click http://claim-sweepstakes.click now!',
    'Congratulations! Your bank card was selected for a $1,000 cashback reward. Enter your card number and PIN at http://cashback-win.xyz',
    'Free Government Solar Panel & Cash Scheme: Register now and pay Rs 2,000 fee to get Rs 50,000 subsidy.',
    'Winner Notification: You won a free Apple Watch! Just pay $4.95 delivery fee at http://watch-winner-claim.top',
    'You won a VIP jackpot of $50,000! Buy a $100 Apple Gift Card to cover processing taxes and send us the code.',
    'Mega Giveaway Alert: Your number won PKR 300,000 in Ramadan Lucky Draw. Send your Easypaisa PIN to receive prize.',
  ]);

  // 5. Phishing Links & Account Takeover
  add('phishing_link', 1, [
    'Netflix Alert: Your monthly payment was declined. Update your credit card within 24 hours to avoid account cancellation: http://netf1ix-billing.xyz',
    'Apple ID Security: Your iCloud account has been locked due to suspicious sign-in. Verify immediately at http://apple-id-unlock.top',
    'Microsoft Account Warning: Unusual sign-in activity detected from Russia. Change your password now at http://micros0ft-login-check.click',
    'Google Security Alert: Someone has your password. Click http://g00gle-account-verify.xyz immediately to secure your Gmail.',
    'WhatsApp Verification Notice: Your WhatsApp account will expire in 24 hours. Verify your number now at http://whatsapp-renew-now.buzz',
    'Amazon Security: Your Prime membership is suspended due to billing error. Update payment at http://amaz0n-prime-fix.xyz',
    'Facebook Copyright Warning: Your page will be permanently deleted in 12 hours. Appeal immediately at http://fb-appeal-center.click',
    'Instagram Notice: Someone reported your account. Verify your login credentials at http://insta-verify-badge.top to avoid ban.',
    'PayPal Security: We noticed an unauthorized login. Confirm your password and card at http://paypa1-secure-login.xyz immediately.',
    'Your email storage is 100% full and incoming emails are blocked. Upgrade for free now at http://webmail-storage-fix.work',
    'Electricity Bill Overdue: Your power will be disconnected tonight at 9 PM! Pay immediately via http://electric-bill-urgent.xyz',
    'Tax Refund Available: You are eligible for a $640 IRS tax refund. Claim directly to your card at http://irs-refund-claim.click',
    'Traffic Fine Notice: You have an unpaid speeding ticket of $120. Pay today at http://traffic-fine-pay.top to avoid license suspension.',
    'Toll Road Alert: Unpaid toll balance of $6.80. Settle within 12 hours at http://ezpass-toll-pay.xyz to avoid $50 late penalty.',
    'Zoom Meeting Alert: Your account password needs immediate reset. Log in at http://zoom-security-reset.click',
    'DocuSign: You have an urgent document waiting for your signature. Sign in with your email password at http://docusign-view-doc.xyz',
    'Dropbox: Someone shared a confidential payment invoice with you. View it by logging in at http://dropb0x-file-share.top',
    'Spotify Payment Failed: Your family plan will be paused today. Update card details at http://spot1fy-billing.click',
    'LinkedIn Alert: You have 4 pending messages from recruiters. Log in at http://linked1n-messages.xyz to read them.',
    'Government ID Expiry: Your digital ID is expiring today. Renew immediately at http://gov-id-renew.buzz to avoid fines.',
    'Gas Utility Warning: Final notice before disconnection! Pay Rs 4,200 immediately using http://gas-bill-pay-now.xyz',
    'Your cloud photos will be permanently deleted in 24 hours due to failed payment. Update card at http://icloud-storage-pay.top',
    'Security Notice: Your router IP has been compromised. Click http://fix-virus-now.click to scan and protect your device.',
    'Action Required: Confirm your login credentials at http://secure-login-verify.loan/account within 2 hours.',
    'Your streaming subscription has expired. Enter your debit card at http://renew-stream-now.xyz to keep watching.',
    'Urgent Invoice Attached: Overdue balance of $890. Pay immediately via http://invoice-portal-pay.xyz',
  ]);

  // 6. Impersonation, Emergency & Authority Scams
  add('impersonation', 1, [
    'Hi Mom, I dropped my phone in water and this is my new temporary number. Can you please transfer $450 urgently for a bill? I will pay you back tomorrow.',
    'Hey Dad, my phone broke so I am messaging from a friend’s WhatsApp. I need Rs 25,000 urgently for an emergency. Please send it to this account and do not call.',
    'This is the Police Department. A warrant has been issued for your arrest due to unpaid taxes. Pay $1,200 via gift cards immediately to avoid jail.',
    'Hello, this is Microsoft Technical Support. Your computer has a dangerous virus stealing your bank info. Give us remote access and pay $299 to fix it.',
    'Hi, it is your boss. I am in a confidential meeting and cannot talk. Please buy five $100 Apple Gift Cards right now and send me the codes urgently.',
    'Grandma, I am in trouble and got arrested after a car accident. Please do not tell Mom or Dad. Wire $2,000 bail money to my lawyer right away.',
    'This is the IRS Tax Enforcement Office. Legal action and police arrest will happen within 2 hours unless you settle your $850 balance immediately.',
    'Hello, I am calling from Customs Police. A package with illegal items was found in your name. Stay on the line and transfer Rs 50,000 to clear your name.',
    'Hi sweetie, I am stuck at the airport and my wallet was stolen. Can you send me $600 via Western Union or crypto right now? Please hurry.',
    'Dear friend, I am a doctor working abroad and my bank account is frozen. Please send $500 via Bitcoin and I will repay you double next week.',
    'FIA Cyber Crime Notice: Your CNIC is linked to money laundering. Verify your bank balance by transferring funds to our audit account immediately.',
    'Hi Mom, I lost my wallet and need Rs 15,000 sent to my friend’s EasyPaisa right now. My mic is broken so do not call, just send it.',
    'This is the Social Security Administration. Your social security number has been suspended for fraud. Press 1 immediately or face arrest.',
    'Hey, this is your son’s new number! Please save it. Also I have an urgent payment due in 20 minutes, can you transfer £300 to this sort code?',
    'Tech Support Alert: Your Windows license expired and hackers are inside your bank. Download AnyDesk now and pay $199 to remove them.',
    'Court Summons Notice: You missed jury duty and owe a $750 fine. Pay immediately using a prepaid debit card to cancel your arrest warrant.',
    'Hi Auntie, I am in the hospital after an accident and need Rs 30,000 urgently. Please send it to this JazzCash number and do not tell anyone yet.',
    'Immigration Office Urgent: Your visa status has an error and you face deportation today. Transfer $900 immediately to resolve this case.',
    'Hello, I am your CEO. I need a quick favor — wire $3,000 to a vendor immediately and keep this strictly confidential between us.',
    'Hi Dad, my banking app is locked on my new phone. Could you pay my rent of $700 to my landlord’s account today? I will send it back tonight.',
    'Police Warrant Alert: Your phone number is linked to a criminal case. Pay a Rs 20,000 clearance bond now or officers will visit your home.',
    'This is Amazon Fraud Support. Someone bought a $1,400 TV on your account. Install TeamViewer on your laptop so we can issue your refund.',
    'Emergency! Your grandson was detained at the border. Send $1,500 via MoneyGram immediately and do not mention this to his parents.',
    'Hello, I accidentally sent you Rs 10,000 on EasyPaisa by mistake! Please send it back to my other number right now, my mother is in the hospital.',
    'Hi, I accidentally sent you a 6 digit WhatsApp code by mistake. Can you please forward that code back to me right now?',
    'This is your utility company supervisor. A technician is on the way to cut your electricity in 30 minutes unless you pay $250 by Zelle right now.',
  ]);

  // 7. SAFE / Legitimate Messages (Rich, diverse, including messages that mention banks/OTP/parcels SAFELY!)
  add('safe', 0, [
    'Hi Mom, just reached home safely. Dinner was delicious, thank you! Will call you tomorrow evening.',
    'Reminder: Your dental checkup with Dr. Ahmed is scheduled for Tuesday at 3:30 PM. Reply C to confirm or call our clinic reception.',
    'Your OTP for login is 482910. Never share this code with anyone, including bank staff. If you did not request this, ignore this message.',
    'Hey Dad, can you pick up some milk and bread on your way back from the mosque? Thanks!',
    'Your order #45892 has been delivered and left at your front porch. Thank you for shopping with us!',
    'School Notice: Parent-teacher meeting will be held this Saturday from 10 AM to 1 PM in the main hall.',
    'Happy Birthday Uncle! Wishing you great health, happiness, and a wonderful year ahead.',
    'Bank Info: Your monthly e-statement for November is now available to view inside the official mobile banking app.',
    'Hi, are we still meeting for coffee at 5 PM today? Let me know if you need a ride.',
    'Appointment Confirmed: Your blood test is booked for Monday at 9:00 AM. Please fast for 8 hours before the visit.',
    'Your pharmacy prescription is ready for pickup at Main Street Pharmacy. Open until 8 PM today.',
    'Weather Alert: Heavy rain is expected tonight. Please drive safely and keep an umbrella handy.',
    'Thank you for your payment of Rs 3,400 towards your monthly internet bill. Your next due date is 15th of next month.',
    'Hey! I shared the family picnic photos in our Google Photos album. Hope you like them!',
    'Flight Reminder: Your flight PK-304 departs tomorrow at 11:15 AM from Terminal 2. Please arrive 2 hours early.',
    'Your verification code is 739201. Do not share this code with anyone. Our team will never ask you for it.',
    'Good morning! Just checking in to see how your knee is feeling today. Remember to take your medicine after breakfast.',
    'Library Notice: Your borrowed book is due in 3 days. You can renew it at the library desk or in the official library app.',
    'Hi, I am running 10 minutes late because of traffic. Go ahead and order tea, I will be right there.',
    'Thank you for visiting City Hospital. Your lab report will be ready at the reception desk tomorrow after 2 PM.',
    'Your electricity bill for this month is Rs 6,200 and the due date is 22nd. You can pay via your regular bank app.',
    'Reminder: Community neighborhood meeting this Sunday at 4 PM at the park pavilion. Everyone is welcome.',
    'Hey sister, I sent you the recipe for biryani we talked about. Let me know how it turns out!',
    'Your package from Daraz is out for delivery today. Cash on delivery amount is Rs 1,250. No online payment needed.',
    'Good news! Your eyeglasses are ready for collection at Vision Optical. Come by anytime between 10 AM and 7 PM.',
    'Hi Dad, I updated the Wi-Fi password on the fridge sticky note. Call me if your tablet does not connect.',
    'Salary Credited: Your account has been credited with your monthly pension. Check your balance in your official bank app.',
    'Your car service is complete and ready for pickup at Toyota Motors. Total bill can be paid at the counter.',
    'Reminder: Please remember to water the plants while we are away this weekend. Spare key is with the neighbor.',
    'Thank you for booking with Green Line Bus. Seat 14A is confirmed for Friday at 8:00 AM.',
    'Hi Mom, I am at the grocery store. Do you need anything else besides apples, tea, and yogurt?',
    'Your gym membership has been renewed for another month. See you at your next workout!',
    'Doctor Follow-up: Please bring your previous prescription slip to your next clinic visit on Thursday.',
    'Hello, this is a friendly reminder that your water filter maintenance is due next week. Call our office to book a time.',
    'We enjoyed having you over for dinner last night! Let us plan another family get-together next month.',
    'Your parcel was delivered to your reception desk at 2:15 PM today. Have a great day!',
    'Notice: Building elevator maintenance will take place tomorrow from 10 AM to 12 PM. Sorry for the inconvenience.',
    'Hi, thank you for sending the notes from class today. They were really helpful for my exam prep.',
    'Security Tip from your bank: Never click unknown links or share your PIN or OTP with anyone on phone or WhatsApp.',
    'Your train ticket is confirmed for Saturday morning. Please carry your original ID card during travel.',
    'Hey, let me know when you reach the airport so I can come pick you up at arrivals.',
    'Happy Eid to you and your entire family! May this year bring peace and blessings.',
    'Your monthly mobile package has been renewed successfully. Enjoy your calls and internet.',
    'Hi Uncle, I fixed the printer issue. You can now print directly from your laptop whenever you need.',
    'Reminder: Tomorrow is a public holiday so the office and banks will remain closed.',
    'Your laundry order is ready for pickup. Thank you for choosing CleanPress.',
    'Hey Mom, just finished my university exam and it went really well! Coming home in an hour.',
    'Receipt: You paid $24.50 at FreshMart Grocery using your debit card ending in 4821. Thank you!',
    'Your Zoom class starts in 15 minutes. Open your student portal to join.',
    'Good night! Sleep well and talk to you in the morning.',
    'Hi, I left your umbrella in the hallway so you do not forget it tomorrow.',
    'Your gas bill payment of Rs 1,850 has been received. Thank you for paying on time.',
    'Happy Anniversary to both of you! Hope you have a lovely dinner tonight.',
    'Your appointment with Dr. Sara has been moved from 4 PM to 4:30 PM today. Please let us know if that works.',
    'Hello neighbor, a delivery box for your apartment was accidentally left at my door. Come grab it whenever you are free!',
    'Your one-time password is 519304 to sign in to your own account. If you did not request it, simply ignore it and do not share it.',
    'Thanks for helping me with the garden yesterday, it looks so clean now!',
    'Reminder: Your child’s vaccination booster is due next month at the community health center.',
    'Hi, could you send me the address of the restaurant for tonight’s family dinner?',
    'Your internet router upgrade is complete. No action is needed from your side.',
    'Congratulations on your graduation! We are all so proud of your hard work.',
    'Your library card is active until December 2027. Happy reading!',
    'Hey, I am watching the cricket match at home. Come over if you are free!',
    'Your order has been packed and will arrive in 2 to 3 business days. You can track it inside the official app.',
    'Just wanted to say thank you for checking on me yesterday. Feeling much better today!',
    'Reminder: Please submit your assignment on the university portal before Friday 11:59 PM.',
    'Your blood pressure readings look steady this week. Keep taking your morning walk!',
    'Hi Dad, I booked our movie tickets for 7 PM tonight. Seats G5 and G6.',
    'Thank you for your donation to the local food bank. Your receipt is available at the front desk.',
    'Your electricity meter reading was recorded today. Regular bill will arrive next week.',
    'Hey, can we reschedule our study session to tomorrow afternoon instead?',
    'Your new glasses prescription is saved on file at our clinic.',
    'Safe travels! Text us once your flight lands.',
    'Good afternoon! Just reminding you that your medicine refill is ready at the neighborhood pharmacy.',
    'Your monthly rent payment was received. Thank you!',
    'Hi, I baked some banana bread and left a loaf on your kitchen counter.',
    'Reminder: Trash collection is tomorrow morning at 7 AM.',
    'Thank you for calling customer care. Your support ticket #9921 has been closed as resolved.',
    'Hey, do you want to go for a walk in the park after Maghrib?',
    'Your school bus will arrive 10 minutes earlier tomorrow due to roadwork.',
    'Hi Mom, I passed my driving test! Coming home to celebrate!',
    'Your reservation for 4 people at Spice Garden is confirmed for 8:00 PM Saturday.',
    'Just checking if you got home okay in the rain.',
    'Your passport is ready for collection at the passport office counter with your original receipt.',
    'Hello, please remember to bring your spectacles and water bottle for the trip tomorrow.',
    'Your Wi-Fi bill has been paid via auto-debit. Have a nice day!',
    'Hi, I found your reading glasses on the sofa and put them on your bedside table.',
    'Thank you for attending the community health workshop today.',
    'Your order from the local bakery is ready for pickup.',
    'See you at Friday prayers! Let us grab lunch together afterwards.',
    'Your phone backup completed successfully last night while charging.',
    'Hey, I made tea! Come downstairs whenever you are ready.',
    'Your subscription to the morning newspaper has been extended for 6 months.',
    'Hi, thanks for watering my plants while I was out of town!',
    'Reminder: Parent orientation starts at 9:30 AM in Auditorium B.',
    'Your bank statement is ready in the official app. Remember, we never ask for your OTP or PIN.',
    'Hello, your tailor called to say your suit is ready for fitting.',
    'Wishing you a speedy recovery! Let me know if you need groceries dropped off.',
    'Your cab has arrived outside the main gate. White Toyota Corolla.',
    'Hi Dad, I sent you the link to the news article we were talking about at breakfast.',
  ]);

  // Expand with realistic natural variations (prefixes/suffixes) so vocabulary generalizes well
  const expanded = [...rows];
  const scamPrefixes = ['ALERT: ', 'Notice: ', 'Urgent! ', 'Important: ', ''];
  const safePrefixes = ['Hi, ', 'Hello, ', 'Quick note: ', 'Reminder: ', ''];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (i % 2 === 0) {
      const prefix = r.isScam
        ? scamPrefixes[i % scamPrefixes.length]
        : safePrefixes[i % safePrefixes.length];
      if (prefix && !r.text.toLowerCase().startsWith(prefix.trim().toLowerCase())) {
        expanded.push({
          text: `${prefix}${r.text}`,
          category: r.category,
          isScam: r.isScam,
        });
      }
    }
  }

  return expanded;
}

function train() {
  const dataset = buildDataset();
  const rng = mulberry32(20261206);

  // Stratified 80/20 split by category
  const byCategory = new Map();
  for (const item of dataset) {
    if (!byCategory.has(item.category)) byCategory.set(item.category, []);
    byCategory.get(item.category).push(item);
  }

  const trainSet = [];
  const testSet = [];
  for (const [, items] of byCategory.entries()) {
    // Shuffle
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const splitIdx = Math.max(1, Math.floor(copy.length * 0.8));
    trainSet.push(...copy.slice(0, splitIdx));
    testSet.push(...copy.slice(splitIdx));
  }

  // 1. Build Vocabulary & IDF from training set only (no data leakage!)
  const docFreq = new Map();
  const tokenizedTrain = trainSet.map((d) => tokenize(d.text));
  for (const tokens of tokenizedTrain) {
    const unique = new Set(tokens);
    for (const tok of unique) {
      docFreq.set(tok, (docFreq.get(tok) || 0) + 1);
    }
  }

  // Keep tokens appearing in at least 2 training docs
  const vocab = [];
  const vocabIndex = new Map();
  const idf = [];
  const N = trainSet.length;

  for (const [tok, df] of docFreq.entries()) {
    if (df >= 2) {
      vocabIndex.set(tok, vocab.length);
      vocab.push(tok);
      idf.push(Math.log((N + 1) / (df + 1)) + 1);
    }
  }

  function vectorize(tokens) {
    const counts = new Map();
    for (const tok of tokens) {
      const idx = vocabIndex.get(tok);
      if (idx !== undefined) {
        counts.set(idx, (counts.get(idx) || 0) + 1);
      }
    }
    const vec = [];
    let normSq = 0;
    for (const [idx, count] of counts.entries()) {
      const tfidf = (1 + Math.log(count)) * idf[idx];
      vec.push([idx, tfidf]);
      normSq += tfidf * tfidf;
    }
    const norm = Math.sqrt(normSq) || 1;
    for (let i = 0; i < vec.length; i++) {
      vec[i][1] /= norm;
    }
    return vec;
  }

  const XTrain = tokenizedTrain.map(vectorize);
  const yTrain = trainSet.map((d) => d.isScam);

  // 2. Train Binary Logistic Regression with L2 Regularization
  const V = vocab.length;
  const weights = new Float64Array(V);
  let bias = 0;
  const lr = 1.6;
  const reg = 0.0008;
  const epochs = 260;

  const sigmoid = (z) => {
    if (z >= 0) return 1 / (1 + Math.exp(-z));
    const ez = Math.exp(z);
    return ez / (1 + ez);
  };

  for (let epoch = 0; epoch < epochs; epoch++) {
    const gradW = new Float64Array(V);
    let gradB = 0;

    for (let i = 0; i < N; i++) {
      let z = bias;
      const vec = XTrain[i];
      for (let k = 0; k < vec.length; k++) {
        z += weights[vec[k][0]] * vec[k][1];
      }
      const pred = sigmoid(z);
      const err = pred - yTrain[i];
      gradB += err;
      for (let k = 0; k < vec.length; k++) {
        gradW[vec[k][0]] += err * vec[k][1];
      }
    }

    const invN = 1 / N;
    bias -= lr * (gradB * invN);
    for (let j = 0; j < V; j++) {
      weights[j] -= lr * (gradW[j] * invN + reg * weights[j]);
    }
  }

  // 3. Train Multi-Class Multinomial Naive Bayes for Scam Category Classification
  const categories = [
    'bank_otp',
    'job_scam',
    'parcel_scam',
    'prize_lottery',
    'phishing_link',
    'impersonation',
    'safe',
  ];
  const catDocCounts = {};
  const catTokenCounts = {};
  const catTotalTokens = {};

  for (const c of categories) {
    catDocCounts[c] = 0;
    catTokenCounts[c] = new Float64Array(V);
    catTotalTokens[c] = 0;
  }

  for (let i = 0; i < N; i++) {
    const c = trainSet[i].category;
    catDocCounts[c] += 1;
    for (const tok of tokenizedTrain[i]) {
      const idx = vocabIndex.get(tok);
      if (idx !== undefined) {
        catTokenCounts[c][idx] += 1;
        catTotalTokens[c] += 1;
      }
    }
  }

  const alpha = 1.0;
  const nbPriors = {};
  const nbLogProbs = {};
  for (const c of categories) {
    nbPriors[c] = Number(Math.log((catDocCounts[c] + 1) / (N + categories.length)).toFixed(5));
    const denom = catTotalTokens[c] + alpha * V;
    const arr = new Array(V);
    for (let j = 0; j < V; j++) {
      arr[j] = Number(Math.log((catTokenCounts[c][j] + alpha) / denom).toFixed(5));
    }
    nbLogProbs[c] = arr;
  }

  // 4. Evaluate on Held-Out 20% Test Set
  let tp = 0,
    fp = 0,
    tn = 0,
    fn = 0;
  let catCorrect = 0;

  for (const item of testSet) {
    const tokens = tokenize(item.text);
    const vec = vectorize(tokens);
    let z = bias;
    for (const [idx, val] of vec) {
      z += weights[idx] * val;
    }
    const prob = sigmoid(z);
    const predScam = prob >= 0.5 ? 1 : 0;

    if (predScam === 1 && item.isScam === 1) tp++;
    else if (predScam === 1 && item.isScam === 0) fp++;
    else if (predScam === 0 && item.isScam === 0) tn++;
    else fn++;

    // Predict category
    let bestCat = 'safe';
    let bestScore = -Infinity;
    for (const c of categories) {
      let score = nbPriors[c];
      for (const tok of tokens) {
        const idx = vocabIndex.get(tok);
        if (idx !== undefined) {
          score += nbLogProbs[c][idx];
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestCat = c;
      }
    }
    if (bestCat === item.category) catCorrect++;
  }

  const accuracy = (tp + tn) / testSet.length;
  const precision = tp / (tp + fp || 1);
  const recall = tp / (tp + fn || 1);
  const f1 = (2 * precision * recall) / (precision + recall || 1);
  const categoryAccuracy = catCorrect / testSet.length;

  // Top learned scam & safe features for transparency on /model page
  const featureWeights = vocab.map((term, i) => ({
    term,
    weight: Number(weights[i].toFixed(4)),
  }));
  const topScamFeatures = [...featureWeights]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 15);
  const topSafeFeatures = [...featureWeights]
    .sort((a, b) => a.weight - b.weight)
    .slice(0, 10);

  const modelArtifact = {
    version: '1.0.0',
    trainedAt: new Date().toISOString(),
    algorithm: 'TF-IDF (Unigrams + Bigrams) + L2 Logistic Regression + Multinomial Naive Bayes',
    vocab,
    idf: idf.map((v) => Number(v.toFixed(5))),
    logistic: {
      bias: Number(bias.toFixed(5)),
      weights: Array.from(weights, (w) => Number(w.toFixed(5))),
    },
    naiveBayes: {
      categories,
      priors: nbPriors,
      logProbs: nbLogProbs,
    },
    metrics: {
      totalSamples: dataset.length,
      trainSamples: trainSet.length,
      testSamples: testSet.length,
      vocabSize: vocab.length,
      accuracy: Number((accuracy * 100).toFixed(2)),
      precision: Number((precision * 100).toFixed(2)),
      recall: Number((recall * 100).toFixed(2)),
      f1Score: Number((f1 * 100).toFixed(2)),
      categoryAccuracy: Number((categoryAccuracy * 100).toFixed(2)),
      confusionMatrix: { tp, fp, tn, fn },
      topScamFeatures,
      topSafeFeatures,
    },
  };

  const outDir = path.resolve(__dirname, '../src/ml');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'model.json');
  fs.writeFileSync(outPath, JSON.stringify(modelArtifact));

  console.log('✅ ScamShield ML Model trained successfully!');
  console.log(`   Dataset: ${dataset.length} samples (${trainSet.length} train / ${testSet.length} test)`);
  console.log(`   Vocabulary: ${vocab.length} TF-IDF features`);
  console.log(`   Test Accuracy:  ${modelArtifact.metrics.accuracy}%`);
  console.log(`   Precision:      ${modelArtifact.metrics.precision}%`);
  console.log(`   Recall:         ${modelArtifact.metrics.recall}%`);
  console.log(`   F1-Score:       ${modelArtifact.metrics.f1Score}%`);
  console.log(`   Category Acc:   ${modelArtifact.metrics.categoryAccuracy}%`);
  console.log(`   Saved to: ${outPath}`);
}

train();
