export type Lang = 'en' | 'hi' | 'te'

export const LANGS: { code: Lang; label: string; native: string; speech: string }[] = [
  { code: 'en', label: 'English', native: 'English', speech: 'en-IN' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', speech: 'hi-IN' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', speech: 'te-IN' },
]

export function speechLang(lang: Lang) {
  return LANGS.find((l) => l.code === lang)?.speech ?? 'en-IN'
}

export function isLang(value: unknown): value is Lang {
  return value === 'en' || value === 'hi' || value === 'te'
}

const dict = {
  dashboard: { en: 'Dashboard', hi: 'डैशबोर्ड', te: 'డాష్‌బోర్డ్' },
  profile: { en: 'Profile & Settings', hi: 'प्रोफ़ाइल और सेटिंग्स', te: 'ప్రొఫైల్ & సెట్టింగ్‌లు' },
  logout: { en: 'Log out', hi: 'लॉग आउट', te: 'లాగ్ అవుట్' },
  welcome: { en: 'Namaste', hi: 'नमस्ते', te: 'నమస్తే' },
  welcomeSub: {
    en: 'Speak or type what you need. VoiceSaathi will take you to the right service.',
    hi: 'बोलिए या लिखिए कि आपको क्या चाहिए। VoiceSaathi आपको सही सेवा तक ले जाएगा।',
    te: 'మీకు ఏమి కావాలో చెప్పండి లేదా టైప్ చేయండి. VoiceSaathi మిమ్మల్ని సరైన సేవకు తీసుకెళ్తుంది.',
  },
  tapToSpeak: { en: 'Tap to speak', hi: 'बोलने के लिए दबाएँ', te: 'మాట్లాడటానికి నొక్కండి' },
  listening: { en: 'Listening… speak now', hi: 'सुन रहा है… अब बोलिए', te: 'వింటోంది… ఇప్పుడు మాట్లాడండి' },
  stop: { en: 'Stop', hi: 'रोकें', te: 'ఆపు' },
  submit: { en: 'Continue', hi: 'आगे बढ़ें', te: 'కొనసాగించు' },
  services: { en: 'Services', hi: 'सेवाएँ', te: 'సేవలు' },
  recent: { en: 'Recent activity', hi: 'हाल की गतिविधि', te: 'ఇటీవలి కార్యకలాపం' },
  quickActions: { en: 'Quick actions', hi: 'त्वरित कार्य', te: 'త్వరిత చర్యలు' },
  language: { en: 'Language', hi: 'भाषा', te: 'భాష' },
  seva: { en: 'VoiceSeva', hi: 'वॉइससेवा', te: 'వాయిస్‌సేవ' },
  sevaDesc: {
    en: 'Draft civic complaints for water, power, roads and more',
    hi: 'पानी, बिजली, सड़क आदि की शिकायत का मसौदा बनाएँ',
    te: 'నీరు, విద్యుత్, రోడ్లు మొదలైన ఫిర్యాదుల ముసాయిదా',
  },
  dukaan: { en: 'DukaanVoice', hi: 'दुकानवॉइस', te: 'దుకాణ్‌వాయిస్' },
  dukaanDesc: {
    en: 'Record sales, expenses and stock for your shop',
    hi: 'अपनी दुकान की बिक्री, खर्च और स्टॉक दर्ज करें',
    te: 'మీ దుకాణం అమ్మకాలు, ఖర్చులు, స్టాక్ నమోదు',
  },
  study: { en: 'StudySaathi', hi: 'स्टडीसाथी', te: 'స్టడీసాథీ' },
  studyDesc: {
    en: 'Ask questions, get simple explanations and take quizzes',
    hi: 'सवाल पूछें, आसान व्याख्या पाएँ और क्विज़ दें',
    te: 'ప్రశ్నలు అడగండి, సులభ వివరణలు, క్విజ్‌లు',
  },
  elder: { en: 'ElderSaathi', hi: 'एल्डरसाथी', te: 'ఎల్డర్‌సాథీ' },
  elderDesc: {
    en: 'Daily and medicine reminders, emergency contacts',
    hi: 'दैनिक व दवा रिमाइंडर, आपातकालीन संपर्क',
    te: 'రోజువారీ & మందుల రిమైండర్లు, అత్యవసర పరిచయాలు',
  },
  health: { en: 'HealthBol', hi: 'हेल्थबोल', te: 'హెల్త్‌బోల్' },
  healthDesc: {
    en: 'Turn symptoms into a clear summary for your doctor',
    hi: 'लक्षणों को डॉक्टर के लिए स्पष्ट सारांश में बदलें',
    te: 'లక్షణాలను డాక్టర్ కోసం స్పష్టమైన సారాంశంగా మార్చండి',
  },
} as const

export type DictKey = keyof typeof dict

export function translate(lang: Lang, key: DictKey) {
  return dict[key][lang] ?? dict[key].en
}
