import { formatDay } from "@/lib/homes";

/**
 * Every word the client portal shows, in English and in simple everyday
 * Nepali. Clients see Nepali first; the "lang" cookie remembers their choice.
 * Text typed by the builder (stage names, update titles, payment labels) is
 * data and is never translated.
 */
export type Lang = "ne" | "en";
export const LANG_COOKIE = "lang";
export const langOf = (value: string | undefined | null): Lang => (value === "en" ? "en" : "ne");

const en = {
  brand: "Ojaskaraa Builders",
  language: "Language",
  signOut: "Sign out",
  previewBar: (name: string) => `Preview: this is what ${name} sees. Only you can see this bar.`,

  // Sign in
  loginTitle: "See how your home is going",
  loginIntro: "Sign in with the username and password we gave you.",
  username: "Username",
  password: "Password",
  show: "Show",
  hide: "Hide",
  signInButton: "See my home",
  signingIn: "Opening…",
  forgotTitle: "Forgot your password?",
  forgotHelp: "Call us. We will give you a new one.",
  callNumber: (phone: string) => `Call ${phone}`,
  callUs: "Call us",
  whatsappUs: "WhatsApp us",

  // Answers from the server
  needBoth: "Please enter your username and password.",
  tooManyTries: "Too many wrong tries. Please wait 15 minutes, or call us.",
  wrongLogin: "That username and password don’t match. Please check them, or ask us for a new password.",
  loginOff: "This login is switched off. Please call us.",
  shortPassword: "Please choose at least 8 characters.",
  tooManyWait: "Too many wrong tries. Please wait 15 minutes.",
  currentWrong: "Your current password isn’t right.",
  passwordChanged: "Your password is changed. Any other phone or computer has been signed out.",
  writeFirst: "Please write a message first.",
  noSuchHome: "We couldn’t find that home.",
  tooManyMessages: "That is a lot of messages in an hour. Please call us instead.",
  sent: "Sent. We will answer here.",
  connectionDropped: "The connection dropped. Please try again.",

  // Homes list
  hello: (name: string) => `Namaste, ${name}`,
  yourHomes: "Your homes",
  noHomes: "Your home will appear here once we add it.",
  stepsShort: (done: number, total: number) => `${done} of ${total} steps done`,
  openHome: "Open",

  // At a glance
  glanceTitle: "Your home at a glance",
  ringCaption: "done",
  progressLabel: "Work done",
  stepsDone: (done: number, total: number) => `${done} of ${total} steps done`,
  stepsFolded: (n: number) => `${n} steps done · tap to see them`,
  stepsLater: (n: number) => `${n} more steps to come · tap to see them`,
  now: "Now",
  next: "Next",
  finishBy: "Expected to finish",
  startsSoon: "Work begins soon.",
  allStepsDone: "All steps done",
  complete: "Your home is complete. Welcome in!",
  attentionTitle: "Needs your attention",
  allGood: "All good. Nothing for you to do.",
  newReply: "New message from Ojaskaraa Builders",

  // Latest update and older ones
  latestTitle: "Latest news from your site",
  noUpdates: "The first photos will appear here as soon as we post them from the site.",
  tapPhoto: "Tap a photo to see it big.",
  watchVideo: "Watch the video",
  seeOlder: (n: number) => `See ${n} older ${n === 1 ? "update" : "updates"}`,
  olderTitle: "Earlier photos and news",
  showMore: (n: number) => `Show ${n} more`,
  viewPhoto: (i: number, n: number) => `View photo ${i} of ${n} full screen`,
  photoAlt: (title: string, i: number) => `${title}, photo ${i}`,

  // Big buttons that jump down the page
  onThisPage: "On this page",
  tilePhotos: "Photos",
  tileSteps: "Steps",
  tileCamera: "Camera",
  tilePayments: "Payments",
  tilePapers: "Papers",
  tileAsk: "Ask us",
  photosCount: (n: number) => `${n} ${n === 1 ? "update" : "updates"}`,
  stepsCount: (done: number, total: number) => `${done} of ${total} done`,
  watchLiveShort: "Watch live",
  papersCount: (n: number) => `${n} ${n === 1 ? "paper" : "papers"}`,
  lateShort: "Payment late",
  dueShort: "Payment due",
  allPaid: "All paid",
  newMessageShort: "New message",

  // Steps
  stagesTitle: "Steps of the work",
  stagesNote: "Green = done. Yellow = happening now. Grey = not started.",
  statusDone: "Done",
  statusDoing: "Working now",
  statusTodo: "Not started",
  doneOn: (date: string) => `Done on ${date}`,

  // Camera
  cameraTitle: "Site camera",
  cameraNote: "Watch your site live.",
  tapToWatch: "Tap to watch live",
  watchNamed: (name: string) => `Watch ${name} live`,
  liveTitle: (name: string) => `Live view: ${name}`,
  stopWatching: "Stop watching",
  howToWatch: "How to watch",
  openCameraApp: "Open camera app",

  // Payments
  paymentsTitle: "Payments",
  paidOf: (paid: string, total: string) => `Paid ${paid} of ${total}`,
  leftToPay: (left: string) => `Left to pay: ${left}`,
  paidOn: (date: string) => `Paid on ${date}`,
  paid: "Paid",
  dueOn: (date: string) => `Due on ${date}`,
  late: (date: string) => `Late. Was due on ${date}`,
  wasDue: (date: string) => `Was due on ${date}`,
  notPaidYet: "Not paid yet",
  // Phone app
  app: {
    title: "Get news of your home on your phone",
    note: "We tell you when there are new photos, a payment is due, or we reply to you.",
    install: "Add to my phone",
    installComputer: "Install the app",
    turnOn: "Turn on notifications",
    turningOn: "Turning on…",
    on: "Notifications are on",
    blocked: "Notifications are blocked on this phone. Open the phone's Settings, find your browser, and allow Notifications.",
    iosTitle: "On iPhone, first put this page on your home screen:",
    iosSteps: ["Tap the Share button (square with an arrow) at the bottom.", "Tap “Add to Home Screen”, then “Add”.", "Open “Ojaskaraa” from your home screen and tap “Turn on notifications”."] as [string, string, string],
    notNow: "Not now",
    failed: "That did not work. Please check your internet and try again.",
  },
  dueAfterStage: (stage: string) => `Due after “${stage}” is done`,

  // Papers
  papersTitle: "Papers",
  papersNote: "Drawings, agreement and bills. Tap to open.",
  open: "Open",

  // Messages
  messagesTitle: "Ask us anything",
  messagesNote: "Write to us here. We will answer here.",
  you: "You",
  newBadge: "New",
  noMessages: "No messages yet. Ask us anything about your home.",
  yourMessage: "Your message",
  messagePlaceholder: "Write here…",
  send: "Send",
  sending: "Sending…",
  previewNoForm: "The client writes their message here.",
  inAHurry: "In a hurry? Call or WhatsApp us.",
  whatsappText: (title: string) => `Namaste, I am writing about my home: ${title}`,

  // Password
  changeMyPassword: "Change my password",
  currentPassword: "Current password",
  newPassword: "New password",
  newPasswordHint: "At least 8 letters or numbers.",
  changePassword: "Change password",
  changing: "Changing…",
};

export type Strings = typeof en;

const ne: Strings = {
  brand: "Ojaskaraa Builders",
  language: "भाषा",
  signOut: "लग आउट",
  previewBar: (name) => `नमुना: ${name} ले यस्तै देख्नुहुन्छ। यो पट्टी तपाईंलाई मात्र देखिन्छ।`,

  loginTitle: "आफ्नो घरको काम हेर्नुहोस्",
  loginIntro: "हामीले दिएको युजरनेम र पासवर्ड हालेर भित्र जानुहोस्।",
  username: "युजरनेम",
  password: "पासवर्ड",
  show: "देखाउनुहोस्",
  hide: "लुकाउनुहोस्",
  signInButton: "मेरो घर हेर्नुहोस्",
  signingIn: "खुल्दैछ…",
  forgotTitle: "पासवर्ड बिर्सनुभयो?",
  forgotHelp: "हामीलाई फोन गर्नुहोस्। हामी नयाँ पासवर्ड दिन्छौं।",
  callNumber: (phone) => `${phone} मा फोन गर्नुहोस्`,
  callUs: "फोन गर्नुहोस्",
  whatsappUs: "WhatsApp गर्नुहोस्",

  needBoth: "कृपया युजरनेम र पासवर्ड दुवै लेख्नुहोस्।",
  tooManyTries: "धेरै पटक गलत भयो। 15 मिनेट पर्खनुहोस्, वा हामीलाई फोन गर्नुहोस्।",
  wrongLogin: "युजरनेम वा पासवर्ड मिलेन। फेरि जाँच्नुहोस्, वा नयाँ पासवर्डका लागि हामीलाई सोध्नुहोस्।",
  loginOff: "यो खाता बन्द गरिएको छ। कृपया हामीलाई फोन गर्नुहोस्।",
  shortPassword: "कम्तीमा 8 अक्षरको पासवर्ड राख्नुहोस्।",
  tooManyWait: "धेरै पटक गलत भयो। 15 मिनेट पर्खनुहोस्।",
  currentWrong: "अहिलेको पासवर्ड मिलेन।",
  passwordChanged: "पासवर्ड फेरियो। अरू फोन वा कम्प्युटरमा खुलेको खाता बन्द भयो।",
  writeFirst: "पहिले सन्देश लेख्नुहोस्।",
  noSuchHome: "यो घर भेटिएन।",
  tooManyMessages: "एक घण्टामा धेरै सन्देश भयो। कृपया हामीलाई फोन गर्नुहोस्।",
  sent: "पठाइयो। हामी यहीँ जवाफ दिन्छौं।",
  connectionDropped: "इन्टरनेट चलेन। फेरि प्रयास गर्नुहोस्।",

  hello: (name) => `नमस्ते, ${name} जी`,
  yourHomes: "तपाईंका घरहरू",
  noHomes: "हामीले घर थपेपछि यहाँ देखिन्छ।",
  stepsShort: (done, total) => `${total} मध्ये ${done} काम सकियो`,
  openHome: "खोल्नुहोस्",

  glanceTitle: "घरको काम कहाँ पुग्यो",
  ringCaption: "सकियो",
  progressLabel: "सकिएको काम",
  stepsDone: (done, total) => `${total} मध्ये ${done} काम सकियो`,
  stepsFolded: (n) => `${n} काम सकियो · हेर्न थिच्नुहोस्`,
  stepsLater: (n) => `अझै ${n} काम बाँकी · हेर्न थिच्नुहोस्`,
  now: "अहिले",
  next: "त्यसपछि",
  finishBy: "सकिने अनुमानित मिति",
  startsSoon: "काम चाँडै सुरु हुन्छ।",
  allStepsDone: "सबै काम सकियो",
  complete: "तपाईंको घर तयार भयो। स्वागत छ!",
  attentionTitle: "तपाईंले ध्यान दिनुपर्ने",
  allGood: "सबै ठीक छ। अहिले तपाईंले केही गर्नुपर्दैन।",
  newReply: "Ojaskaraa Builders बाट नयाँ सन्देश आयो",

  latestTitle: "तपाईंको घरको नयाँ खबर",
  noUpdates: "साइटबाट फोटो पठाउने बित्तिकै यहाँ देखिन्छ।",
  tapPhoto: "ठूलो हेर्न फोटोमा थिच्नुहोस्।",
  watchVideo: "भिडियो हेर्नुहोस्",
  seeOlder: (n) => `पहिलेका ${n} खबर हेर्नुहोस्`,
  olderTitle: "पहिलेका फोटो र खबर",
  showMore: (n) => `अझै ${n} खबर हेर्नुहोस्`,
  viewPhoto: (i, n) => `फोटो ${i} (${n} मध्ये) ठूलो गरी हेर्नुहोस्`,
  photoAlt: (title, i) => `${title}, फोटो ${i}`,

  onThisPage: "यो पेजमा",
  tilePhotos: "फोटो",
  tileSteps: "कामका चरण",
  tileCamera: "क्यामेरा",
  tilePayments: "भुक्तानी",
  tilePapers: "कागजपत्र",
  tileAsk: "हामीलाई सोध्नुहोस्",
  photosCount: (n) => `${n} वटा खबर`,
  stepsCount: (done, total) => `${total} मध्ये ${done} सकियो`,
  watchLiveShort: "लाइभ हेर्नुहोस्",
  papersCount: (n) => `${n} वटा`,
  lateShort: "भुक्तानी ढिलो",
  dueShort: "तिर्ने बेला आयो",
  allPaid: "सबै तिरियो",
  newMessageShort: "नयाँ सन्देश",

  stagesTitle: "कामका चरणहरू",
  stagesNote: "हरियो = सकियो। पहेँलो = अहिले हुँदैछ। खैरो = सुरु भएको छैन।",
  statusDone: "सकियो",
  statusDoing: "अहिले हुँदैछ",
  statusTodo: "सुरु भएको छैन",
  doneOn: (date) => `${date} मा सकियो`,

  cameraTitle: "साइटको क्यामेरा",
  cameraNote: "आफ्नो घरको काम लाइभ हेर्नुहोस्।",
  tapToWatch: "लाइभ हेर्न थिच्नुहोस्",
  watchNamed: (name) => `${name} लाइभ हेर्नुहोस्`,
  liveTitle: (name) => `लाइभ: ${name}`,
  stopWatching: "हेर्न बन्द गर्नुहोस्",
  howToWatch: "कसरी हेर्ने",
  openCameraApp: "क्यामेरा एप खोल्नुहोस्",

  paymentsTitle: "भुक्तानी",
  paidOf: (paid, total) => `${total} मध्ये ${paid} तिरिसकियो`,
  leftToPay: (left) => `तिर्न बाँकी: ${left}`,
  paidOn: (date) => `${date} मा तिरियो`,
  paid: "तिरियो",
  dueOn: (date) => `${date} सम्म तिर्नुपर्ने`,
  late: (date) => `ढिलो भयो। ${date} मा तिर्नुपर्ने थियो`,
  wasDue: (date) => `${date} मा तिर्नुपर्ने थियो`,
  notPaidYet: "अझै तिरिएको छैन",
  app: {
    title: "घरको खबर फोनमै पाउनुहोस्",
    note: "नयाँ फोटो आउँदा, भुक्तानीको समय हुँदा वा हामीले जवाफ दिँदा तपाईंलाई खबर गर्छौं।",
    install: "फोनमा राख्नुहोस्",
    installComputer: "एप राख्नुहोस्",
    turnOn: "सूचना खोल्नुहोस्",
    turningOn: "खोल्दै…",
    on: "सूचना खुला छ",
    blocked: "यो फोनमा सूचना बन्द छ। फोनको Settings मा गएर आफ्नो ब्राउजर खोज्नुहोस् र Notifications खोल्नुहोस्।",
    iosTitle: "आईफोनमा पहिले यो पेज होम स्क्रिनमा राख्नुहोस्:",
    iosSteps: ["तल रहेको Share बटन (तीर भएको बाकस) थिच्नुहोस्।", "“Add to Home Screen” थिच्नुहोस्, अनि “Add”।", "होम स्क्रिनबाट “Ojaskaraa” खोलेर “सूचना खोल्नुहोस्” थिच्नुहोस्।"],
    notNow: "अहिले होइन",
    failed: "भएन। इन्टरनेट हेरेर फेरि प्रयास गर्नुहोस्।",
  },
  dueAfterStage: (stage) => `“${stage}” सकिएपछि तिर्नुपर्ने`,

  papersTitle: "कागजपत्र",
  papersNote: "नक्सा, सम्झौता र बिलहरू। खोल्न थिच्नुहोस्।",
  open: "खोल्नुहोस्",

  messagesTitle: "हामीलाई सोध्नुहोस्",
  messagesNote: "यहाँ लेख्नुहोस्। हामी यहीँ जवाफ दिन्छौं।",
  you: "तपाईं",
  newBadge: "नयाँ",
  noMessages: "अहिलेसम्म कुनै सन्देश छैन। घरबारे जे पनि सोध्नुहोस्।",
  yourMessage: "तपाईंको सन्देश",
  messagePlaceholder: "यहाँ लेख्नुहोस्…",
  send: "पठाउनुहोस्",
  sending: "पठाउँदै…",
  previewNoForm: "ग्राहकले यहाँ सन्देश लेख्नुहुन्छ।",
  inAHurry: "छिटो चाहियो? फोन वा WhatsApp गर्नुहोस्।",
  whatsappText: (title) => `नमस्ते, म मेरो घर (${title}) बारे सोध्न चाहन्छु।`,

  changeMyPassword: "मेरो पासवर्ड फेर्नुहोस्",
  currentPassword: "अहिलेको पासवर्ड",
  newPassword: "नयाँ पासवर्ड",
  newPasswordHint: "कम्तीमा 8 अक्षर वा अंक।",
  changePassword: "पासवर्ड फेर्नुहोस्",
  changing: "फेर्दै…",
};

export const STRINGS: Record<Lang, Strings> = { en, ne };

const neDay = new Intl.DateTimeFormat("ne-NP-u-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kathmandu" });

/** "21 December 2026", or "21 डिसेम्बर 2026" in Nepali (English digits, easy to read). */
export function dayIn(lang: Lang, d: Date) {
  if (lang === "en") return formatDay(d);
  const part = Object.fromEntries(neDay.formatToParts(d).map((p) => [p.type, p.value]));
  return part.day && part.month && part.year ? `${part.day} ${part.month} ${part.year}` : formatDay(d);
}

/** "Rs. 12,50,000", or "रु. 12,50,000" in Nepali. */
export function moneyIn(lang: Lang, n: number) {
  return `${lang === "ne" ? "रु." : "Rs."}\u00a0${new Intl.NumberFormat("en-IN").format(n)}`;
}
