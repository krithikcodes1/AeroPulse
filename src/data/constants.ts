import { CommunityProfile, FamilyProfile, Language } from '../types/cleanAir';

export const INDIAN_CITIES = [
  'Delhi',
  'Noida',
  'Gurugram',
  'Lucknow',
  'Kanpur',
  'Patna',
  'Kolkata',
  'Ahmedabad',
  'Mumbai',
  'Chennai',
  'Hyderabad',
  'Bengaluru',
  'Chandigarh',
  'Jaipur',
];

export interface AqiBandInfo {
  band: string;
  labelEn: string;
  labelHi: string;
  plainMeaningEn: string;
  plainMeaningHi: string;
  range: string;
  hex: string;
  softBg: string;
  borderHex: string;
  badgeTextClass: string;
  badgeBgClass: string;
}

export function getAqiBandInfo(aqi: number): AqiBandInfo {
  const clamped = Math.max(0, Math.min(500, Math.round(aqi)));
  if (clamped <= 50) {
    return {
      band: 'Good',
      labelEn: 'Clean Air (Good)',
      labelHi: 'साफ हवा (अच्छा)',
      plainMeaningEn: 'Safe to go outside and open windows freely.',
      plainMeaningHi: 'बाहर जाने और खिड़कियां खोलने के लिए बिल्कुल सुरक्षित।',
      range: '0–50',
      hex: '#16a34a',
      softBg: 'rgba(22, 163, 74, 0.12)',
      borderHex: 'rgba(22, 163, 74, 0.35)',
      badgeTextClass: 'text-emerald-800 dark:text-emerald-200',
      badgeBgClass: 'bg-emerald-100/80 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-800',
    };
  }
  if (clamped <= 100) {
    return {
      band: 'Satisfactory',
      labelEn: 'Mostly Clean (Okay)',
      labelHi: 'ठीक हवा (संतोषजनक)',
      plainMeaningEn: 'Fine for most people; sensitive lungs should take it easy.',
      plainMeaningHi: 'अधिकांश लोगों के लिए ठीक है; सांस के मरीज थोड़ी सावधानी रखें।',
      range: '51–100',
      hex: '#65a30d',
      softBg: 'rgba(101, 163, 13, 0.12)',
      borderHex: 'rgba(101, 163, 13, 0.35)',
      badgeTextClass: 'text-lime-800 dark:text-lime-200',
      badgeBgClass: 'bg-lime-100/80 dark:bg-lime-950/70 border-lime-300 dark:border-lime-800',
    };
  }
  if (clamped <= 200) {
    return {
      band: 'Moderate',
      labelEn: 'Slightly Dusty (Moderate)',
      labelHi: 'हल्की धूल और धुआं (मध्यम)',
      plainMeaningEn: 'Older adults, children, and asthma patients should avoid heavy outdoor exercise.',
      plainMeaningHi: 'बुजुर्ग, बच्चे और अस्थमा के मरीज बाहर ज्यादा मेहनत वाले काम न करें।',
      range: '101–200',
      hex: '#ca8a04',
      softBg: 'rgba(202, 138, 4, 0.12)',
      borderHex: 'rgba(202, 138, 4, 0.35)',
      badgeTextClass: 'text-amber-800 dark:text-amber-200',
      badgeBgClass: 'bg-amber-100/80 dark:bg-amber-950/70 border-amber-300 dark:border-amber-800',
    };
  }
  if (clamped <= 300) {
    return {
      band: 'Poor',
      labelEn: 'Unhealthy Air (Poor)',
      labelHi: 'खराब हवा (नुकसानदेह)',
      plainMeaningEn: 'Can cause throat irritation or coughing. Wear a good mask outside.',
      plainMeaningHi: 'गले में खराश या खांसी हो सकती है। बाहर जाते समय अच्छा मास्क पहनें।',
      range: '201–300',
      hex: '#ea580c',
      softBg: 'rgba(234, 88, 12, 0.12)',
      borderHex: 'rgba(234, 88, 12, 0.35)',
      badgeTextClass: 'text-orange-800 dark:text-orange-200',
      badgeBgClass: 'bg-orange-100/80 dark:bg-orange-950/70 border-orange-300 dark:border-orange-800',
    };
  }
  if (clamped <= 400) {
    return {
      band: 'Very Poor',
      labelEn: 'Heavy Smog (Very Poor)',
      labelHi: 'बहुत खराब हवा (गहरा स्मॉग)',
      plainMeaningEn: 'Avoid morning/evening walks outside. Keep windows closed during peak smog.',
      plainMeaningHi: 'सुबह और शाम बाहर टहलने न जाएं। धुंध के समय खिड़कियां बंद रखें।',
      range: '301–400',
      hex: '#dc2626',
      softBg: 'rgba(220, 38, 38, 0.12)',
      borderHex: 'rgba(220, 38, 38, 0.38)',
      badgeTextClass: 'text-red-800 dark:text-red-200',
      badgeBgClass: 'bg-red-100/80 dark:bg-red-950/70 border-red-300 dark:border-red-800',
    };
  }
  return {
    band: 'Severe',
    labelEn: 'Dangerous Smog (Severe)',
    labelHi: 'खतरनाक स्मॉग (गंभीर)',
    plainMeaningEn: 'Stay indoors as much as possible. Seal door/window gaps and protect elders & kids.',
    plainMeaningHi: 'जितना हो सके घर के अंदर रहें। दरवाजों-खिड़कियों की दरारें बंद रखें और बुजुर्गों-बच्चों का विशेष ध्यान रखें।',
    range: '401–500',
    hex: '#881337',
    softBg: 'rgba(136, 19, 55, 0.14)',
    borderHex: 'rgba(136, 19, 55, 0.45)',
    badgeTextClass: 'text-rose-950 dark:text-rose-100',
    badgeBgClass: 'bg-rose-200/80 dark:bg-rose-950/80 border-rose-400 dark:border-rose-800',
  };
}

export const DEMO_PROFILE_DELHI: FamilyProfile = {
  city: 'Delhi',
  aqi: 380,
  adults: 2,
  children: 1,
  elderly: 0,
  conditions: {
    asthma: true,
    heart: false,
    pregnancy: false,
    allergies: true,
  },
  commute: 'car',
  homeType: 'apartment',
  floorLevel: 12,
  windowType: 'standard',
  cooling: 'ac',
  cookingFuel: 'lpg',
  indoorPlants: true,
  budget: 'Medium',
  language: 'en',
};

export const DEMO_PROFILE_LUCKNOW: FamilyProfile = {
  city: 'Lucknow',
  aqi: 290,
  adults: 0,
  children: 0,
  elderly: 2,
  conditions: {
    asthma: false,
    heart: true,
    pregnancy: false,
    allergies: false,
  },
  commute: 'two-wheeler',
  homeType: 'house',
  floorLevel: 0,
  windowType: 'leaky',
  cooling: 'fan',
  cookingFuel: 'chulha',
  indoorPlants: false,
  budget: 'Low',
  language: 'hi',
};

export const DEFAULT_COMMUNITY_PROFILE: CommunityProfile = {
  communityType: 'apartment_society',
  memberCount: 250,
  topConcern: 'waste_burning',
  city: 'Delhi',
  aqi: 360,
  language: 'en',
};

export const DEFAULT_CHAT_CHIPS: Record<Language, string[]> = {
  en: [
    'Is it safe for my child or parents to go for a walk today?',
    'Which face mask is easiest to breathe in and protects well?',
    'How can we clean indoor air without buying a costly machine?',
    'What time of day is safest to open windows for fresh air?',
  ],
  hi: [
    'क्या आज बच्चों या बुजुर्गों का बाहर टहलना सुरक्षित है?',
    'कौन सा मास्क पहनने में आरामदायक और सुरक्षित है?',
    'बिना महंगी मशीन खरीदे घर की हवा कैसे साफ रखें?',
    'ताजी हवा के लिए खिड़कियां खोलने का सबसे सही समय क्या है?',
  ],
};

export const LOADING_MESSAGES: Record<Language, string[]> = {
  en: [
    'Checking the outside air in your city...',
    'Preparing simple daily steps for your family...',
    'Finding easy, low-cost ways to keep your rooms clean...',
    'Calculating how much smoke and dust you can avoid...',
  ],
  hi: [
    'आपके शहर की हवा की स्थिति देखी जा रही है...',
    'आपके परिवार के लिए आसान दैनिक उपाय तैयार हो रहे हैं...',
    'घर के कमरों की हवा साफ रखने के सरल तरीके चुने जा रहे हैं...',
    'धुएं और धूल से बचाव का अनुमान लगाया जा रहा है...',
  ],
};

export const UI_STRINGS = {
  en: {
    appName: 'Clean Air Coach',
    tagline: 'Breathe smarter. Together.',
    familyTab: 'My Family Plan',
    communityTab: 'Neighborhood Plan',
    printPlan: 'Print Page',
    aboutBtn: 'How It Works',
    profileHeading: 'Step 1: Tell Us About Your Home',
    demoProfilesLabel: 'Try a Ready-Made Example (1 Click):',
    demoDelhi: 'Delhi Family (Heavy Smog · Score 380)',
    demoLucknow: 'Lucknow Senior Couple (Score 290 · हिंदी)',
    cityLabel: 'Your City or Area',
    aqiLabel: 'How Dirty is Outside Air Today? (Air Score 0–500)',
    householdLabel: 'Who Lives in Your Home?',
    adults: 'Adults',
    children: 'Children',
    elderly: 'Seniors (60+ yrs)',
    healthSensitivities: 'Any Health Concerns in the Family? (Tick all that apply)',
    asthma: 'Breathing / Asthma',
    heart: 'Heart Problem',
    pregnancy: 'Expecting Mother',
    allergies: 'Cough / Dust Allergy',
    commuteLabel: 'How Do You Usually Travel Outside?',
    homeSetupLabel: 'Your House & Kitchen Details',
    homeType: 'Type of Home',
    floorLevel: 'Which Floor? (0 for Ground)',
    windowType: 'Do Windows Close Tightly?',
    cooling: 'Fans, AC, or Air Cleaner',
    cookingFuel: 'What Do You Cook With?',
    indoorPlants: 'We have indoor plants',
    budgetLabel: 'How Much Can You Spend on Solutions?',
    languageLabel: 'Language / भाषा',
    generateBtn: 'Show My Family Clean Air Plan',
    generatingBtn: 'Preparing Your Plan...',
    askAiBtn: 'Ask a Question About This',
    chatTitle: 'Ask Your Clean Air Coach',
    chatSubtitle: 'Simple answers in plain language',
    chatPlaceholder: 'Type your question here and press Enter...',
    safetyFooter:
      'General guidance, not medical advice. If you or a family member has breathing difficulty, chest pain, or severe symptoms, consult a doctor.',
    advisoryBannerHigh:
      'Important Health Alert: Outside air is very smoky today. Please avoid morning or evening walks outside, keep inhalers and regular medicines nearby, and call a doctor immediately if anyone feels breathless or has chest pain.',
    filterAll: 'Show All Steps',
    filterFree: 'Free Steps Only (₹0)',
    filterHighImpact: 'Most Helpful First',
    filterEasy: 'Easiest to Do',
    illDoThis: "I'll do this",
    showMeHow: 'See simple steps',
    whyItMatters: 'How this helps you:',
    approxLabel: 'roughly',
    planProgress: 'Your Daily Checklist',
    adoptedLabel: 'steps chosen',
  },
  hi: {
    appName: 'Clean Air Coach',
    tagline: 'Breathe smarter. Together.',
    familyTab: 'परिवार की योजना',
    communityTab: 'मोहल्ला / सोसायटी योजना',
    printPlan: 'प्रिंट करें',
    aboutBtn: 'आसान जानकारी',
    profileHeading: 'कदम 1: अपने घर और परिवार के बारे में बताएं',
    demoProfilesLabel: 'तैयार उदाहरण एक क्लिक में देखें:',
    demoDelhi: 'दिल्ली परिवार (गहरा स्मॉग · स्कोर 380)',
    demoLucknow: 'लखनऊ बुजुर्ग दंपति (स्कोर 290 · हिंदी)',
    cityLabel: 'आपका शहर या इलाका',
    aqiLabel: 'आज बाहर की हवा कैसी है? (प्रदूषण स्कोर 0–500)',
    householdLabel: 'घर में कौन-कौन रहते हैं?',
    adults: 'वयस्क',
    children: 'बच्चे',
    elderly: 'बुजुर्ग (60+ वर्ष)',
    healthSensitivities: 'क्या घर में किसी को ये स्वास्थ्य समस्याएं हैं?',
    asthma: 'अस्थमा / सांस फूलना',
    heart: 'दिल की बीमारी',
    pregnancy: 'गर्भवती महिला',
    allergies: 'खांसी / धूल से एलर्जी',
    commuteLabel: 'बाहर आने-जाने का मुख्य साधन',
    homeSetupLabel: 'आपके घर और रसोई की जानकारी',
    homeType: 'घर कैसा है?',
    floorLevel: 'कौन सी मंजिल? (ग्राउंड के लिए 0)',
    windowType: 'खिड़कियां कैसी हैं?',
    cooling: 'पंखा, एसी या हवा साफ करने की मशीन',
    cookingFuel: 'खाना किस पर बनता है?',
    indoorPlants: 'घर के अंदर गमले/पौधे हैं',
    budgetLabel: 'उपायों के लिए आपका बजट',
    languageLabel: 'भाषा / Language',
    generateBtn: 'मेरे परिवार के लिए आसान उपाय दिखाएं',
    generatingBtn: 'आपके उपाय तैयार हो रहे हैं...',
    askAiBtn: 'इस बारे में सवाल पूछें',
    chatTitle: 'क्लीन एयर कोच से पूछें',
    chatSubtitle: 'सीधी और सरल भाषा में तुरंत सलाह',
    chatPlaceholder: 'अपना सवाल यहां लिखें और Enter दबाएं...',
    safetyFooter:
      'सामान्य मार्गदर्शन, चिकित्सा सलाह नहीं। यदि आपको या परिवार के किसी सदस्य को सांस लेने में कठिनाई, सीने में दर्द या गंभीर लक्षण हैं, तो तुरंत डॉक्टर से मिलें।',
    advisoryBannerHigh:
      'जरूरी स्वास्थ्य सावधानी: आज बाहर हवा में धुआं और प्रदूषण बहुत अधिक है। कृपया सुबह-शाम बाहर टहलने न जाएं, अपनी नियमित दवाएं और इनहेलर पास रखें, और सांस लेने में तकलीफ या सीने में दर्द होने पर तुरंत डॉक्टर को दिखाएं।',
    filterAll: 'सभी उपाय दिखाएं',
    filterFree: 'केवल मुफ्त उपाय (₹0)',
    filterHighImpact: 'सबसे ज्यादा फायदेमंद',
    filterEasy: 'सबसे आसान उपाय',
    illDoThis: 'मैं यह करूंगा/करूंगी',
    showMeHow: 'करने का आसान तरीका देखें',
    whyItMatters: 'इससे क्या फायदा होगा:',
    approxLabel: 'लगभग',
    planProgress: 'आपकी चुनी हुई सूची',
    adoptedLabel: 'उपाय चुने गए',
  },
};
