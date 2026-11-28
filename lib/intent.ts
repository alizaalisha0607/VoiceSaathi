import type { ModuleId } from '@/lib/modules'
import type { ComplaintCategory } from '@/lib/types'

const KEYWORDS: Record<ModuleId, string[]> = {
  seva: [
    'complaint', 'complain', 'water supply', 'no water', 'pothole', 'road', 'garbage', 'drain', 'sewage',
    'streetlight', 'street light', 'electricity', 'power cut', 'municipal', 'sanitation',
    'शिकायत', 'पानी', 'सड़क', 'बिजली', 'कचरा', 'नाली', 'स्ट्रीटलाइट',
    'ఫిర్యాదు', 'నీరు', 'నీళ్లు', 'రోడ్డు', 'కరెంట్', 'విద్యుత్', 'చెత్త', 'వీధి దీపం',
  ],
  dukaan: [
    'sold', 'sale', 'sell', 'expense', 'spent', 'bought', 'purchase', 'stock', 'inventory', 'rupees', 'rs', '₹', 'shop', 'profit',
    'बेचा', 'बिक्री', 'खर्च', 'खरीदा', 'रुपये', 'दुकान', 'स्टॉक', 'मुनाफा',
    'అమ్మాను', 'అమ్మకం', 'ఖర్చు', 'కొన్నాను', 'రూపాయలు', 'దుకాణం', 'లాభం',
  ],
  study: [
    'what is', 'explain', 'why', 'how does', 'define', 'quiz', 'study', 'learn', 'science', 'maths', 'math', 'history', 'homework',
    'क्या है', 'समझाओ', 'समझाइए', 'क्यों', 'पढ़ाई', 'क्विज़', 'गणित', 'विज्ञान',
    'అంటే ఏమిటి', 'వివరించు', 'ఎందుకు', 'చదువు', 'క్విజ్', 'గణితం', 'సైన్స్',
  ],
  elder: [
    'remind', 'reminder', 'medicine', 'tablet', 'pill', 'alarm', 'emergency contact', 'appointment',
    'याद दिला', 'दवा', 'दवाई', 'गोली', 'रिमाइंडर',
    'గుర్తు చేయి', 'మందు', 'మాత్ర', 'రిమైండర్',
  ],
  health: [
    'fever', 'pain', 'headache', 'cough', 'cold', 'vomit', 'symptom', 'dizzy', 'sick', 'stomach', 'breath',
    'बुखार', 'दर्द', 'सिरदर्द', 'खांसी', 'उल्टी', 'चक्कर', 'बीमार', 'लक्षण',
    'జ్వరం', 'నొప్పి', 'తలనొప్పి', 'దగ్గు', 'వాంతి', 'కళ్లు తిరగడం', 'లక్షణాలు',
  ],
}

const PRIORITY: ModuleId[] = ['elder', 'dukaan', 'health', 'seva', 'study']

export function detectModule(text: string): ModuleId | null {
  const lower = text.toLowerCase()
  let best: ModuleId | null = null
  let bestScore = 0
  for (const id of PRIORITY) {
    const score = KEYWORDS[id].reduce((s, k) => (lower.includes(k) ? s + k.length : s), 0)
    if (score > bestScore) {
      best = id
      bestScore = score
    }
  }
  return best
}

const CATEGORY_WORDS: Record<ComplaintCategory, string[]> = {
  water: ['water', 'tap', 'pipeline', 'पानी', 'नल', 'నీరు', 'నీళ్లు', 'కుళాయి'],
  electricity: ['electricity', 'power', 'current', 'transformer', 'बिजली', 'करंट', 'కరెంట్', 'విద్యుత్'],
  roads: ['road', 'pothole', 'footpath', 'सड़क', 'गड्ढा', 'రోడ్డు', 'గుంత'],
  sanitation: ['garbage', 'drain', 'sewage', 'waste', 'dustbin', 'कचरा', 'नाली', 'చెత్త', 'మురుగు'],
  streetlights: ['streetlight', 'street light', 'lamp', 'स्ट्रीटलाइट', 'वीधी', 'వీధి దీపం', 'లైట్'],
  other: [],
}

export function detectComplaintCategory(text: string): ComplaintCategory {
  const lower = text.toLowerCase()
  if (CATEGORY_WORDS.streetlights.some((w) => lower.includes(w))) return 'streetlights'
  for (const cat of ['water', 'electricity', 'roads', 'sanitation'] as ComplaintCategory[]) {
    if (CATEGORY_WORDS[cat].some((w) => lower.includes(w))) return cat
  }
  return 'other'
}

const EXPENSE_WORDS = ['expense', 'spent', 'paid', 'bought', 'purchase', 'rent', 'bill', 'खर्च', 'खरीदा', 'दिया', 'किराया', 'ఖర్చు', 'కొన్నాను', 'చెల్లించాను', 'అద్దె']

const DEVANAGARI_DIGITS = '०१२३४५६७८९'
const TELUGU_DIGITS = '౦౧౨౩౪౫౬౭౮౯'

function normalizeDigits(text: string) {
  return text.replace(/[०-९౦-౯]/g, (d) => {
    const dev = DEVANAGARI_DIGITS.indexOf(d)
    return String(dev >= 0 ? dev : TELUGU_DIGITS.indexOf(d))
  })
}

export function parseTransaction(text: string): {
  type: 'sale' | 'expense'
  amount: number | null
  description: string
} {
  const normalized = normalizeDigits(text).replace(/,/g, '')
  const lower = normalized.toLowerCase()
  const type = EXPENSE_WORDS.some((w) => lower.includes(w)) ? 'expense' : 'sale'

  const currencyMatch =
    lower.match(/(?:₹|rs\.?|inr)\s*(\d+(?:\.\d{1,2})?)/) ??
    lower.match(/(\d+(?:\.\d{1,2})?)\s*(?:rupees|rupee|rs|₹|रुपये|रुपए|रुपया|రూపాయలు|రూపాయి)/)
  const allNumbers = [...lower.matchAll(/\d+(?:\.\d{1,2})?/g)].map((m) => Number(m[0]))
  const amount = currencyMatch ? Number(currencyMatch[1]) : allNumbers.length ? Math.max(...allNumbers) : null

  return { type, amount: amount && amount > 0 ? amount : null, description: text.trim() }
}
