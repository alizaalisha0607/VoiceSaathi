export type QuizQuestion = {
  question: string
  options: string[]
  answerIndex: number
  explanation: string
}

export const SUBJECTS = ['Mathematics', 'Science', 'Social Studies', 'English', 'General Knowledge'] as const

const DEMO_ANSWERS: { match: string[]; answer: string }[] = [
  {
    match: ['photosynthesis', 'प्रकाश संश्लेषण', 'కిరణజన్య'],
    answer:
      'Photosynthesis is how green plants make their own food.\n\n1. Leaves take in sunlight using a green pigment called chlorophyll.\n2. Roots absorb water and leaves take in carbon dioxide from the air.\n3. Using sunlight energy, the plant turns water and carbon dioxide into glucose (sugar) and releases oxygen.\n\nSimple formula: carbon dioxide + water + sunlight → glucose + oxygen.\n\nExample: The oxygen we breathe comes largely from this process.',
  },
  {
    match: ['fraction', 'भिन्न', 'భిన్న'],
    answer:
      'A fraction shows a part of a whole.\n\nIn 3/4, the bottom number (4) is the denominator — the whole is split into 4 equal parts. The top number (3) is the numerator — we take 3 of those parts.\n\nExample: If a roti is cut into 4 equal pieces and you eat 3, you ate 3/4 of the roti.',
  },
  {
    match: ['gravity', 'गुरुत्वाकर्षण', 'గురుత్వాకర్షణ'],
    answer:
      'Gravity is a force that pulls objects towards each other. The Earth is very large, so it pulls everything towards its centre.\n\nThat is why a ball falls down when you drop it, and why the Moon keeps going around the Earth.\n\nIsaac Newton explained gravity in 1687.',
  },
]

export function demoAnswer(subject: string, question: string) {
  const lower = question.toLowerCase()
  const hit = DEMO_ANSWERS.find((d) => d.match.some((m) => lower.includes(m)))
  if (hit) return hit.answer
  return `This is a demo-mode response for ${subject}.\n\nYour question was: "${question.trim()}"\n\nIn demo mode VoiceSaathi only has sample answers for topics like photosynthesis, fractions and gravity. When the AI service is reachable, you will get a full, simple explanation with examples for any question.\n\nTip: Break the question into smaller parts, look for key words, and try to connect the idea to something you see in daily life.`
}

const DEMO_QUIZZES: Record<string, QuizQuestion[]> = {
  Mathematics: [
    { question: 'What is 15 × 4?', options: ['45', '60', '50', '75'], answerIndex: 1, explanation: '15 × 4 = 60.' },
    { question: 'Which fraction is equal to 1/2?', options: ['2/3', '3/6', '1/3', '4/6'], answerIndex: 1, explanation: '3/6 simplifies to 1/2.' },
    { question: 'What is the perimeter of a square with side 5 cm?', options: ['10 cm', '25 cm', '20 cm', '15 cm'], answerIndex: 2, explanation: 'Perimeter = 4 × side = 20 cm.' },
    { question: 'What is 25% of 200?', options: ['25', '50', '75', '100'], answerIndex: 1, explanation: '25% means one quarter; 200 ÷ 4 = 50.' },
    { question: 'Which is a prime number?', options: ['9', '15', '13', '21'], answerIndex: 2, explanation: '13 is divisible only by 1 and itself.' },
  ],
  Science: [
    { question: 'Which gas do plants release during photosynthesis?', options: ['Carbon dioxide', 'Nitrogen', 'Oxygen', 'Hydrogen'], answerIndex: 2, explanation: 'Plants release oxygen.' },
    { question: 'What is the boiling point of water at sea level?', options: ['50°C', '100°C', '90°C', '120°C'], answerIndex: 1, explanation: 'Water boils at 100°C at sea level.' },
    { question: 'Which organ pumps blood in the human body?', options: ['Lungs', 'Liver', 'Heart', 'Kidney'], answerIndex: 2, explanation: 'The heart pumps blood.' },
    { question: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Mercury'], answerIndex: 1, explanation: 'Mars looks red due to iron oxide.' },
    { question: 'What force pulls objects towards the Earth?', options: ['Magnetism', 'Friction', 'Gravity', 'Tension'], answerIndex: 2, explanation: 'Gravity pulls objects towards the Earth.' },
  ],
}

export function demoQuiz(subject: string): QuizQuestion[] {
  return DEMO_QUIZZES[subject] ?? [
    { question: 'What is the capital of India?', options: ['Mumbai', 'New Delhi', 'Kolkata', 'Chennai'], answerIndex: 1, explanation: 'New Delhi is the capital of India.' },
    { question: 'Who wrote the Indian national anthem?', options: ['Bankim Chandra Chatterjee', 'Rabindranath Tagore', 'Sarojini Naidu', 'Subramania Bharati'], answerIndex: 1, explanation: 'Rabindranath Tagore wrote "Jana Gana Mana".' },
    { question: 'In which year did India become independent?', options: ['1945', '1947', '1950', '1952'], answerIndex: 1, explanation: 'India became independent on 15 August 1947.' },
    { question: 'Which is the longest river in India?', options: ['Godavari', 'Yamuna', 'Ganga', 'Krishna'], answerIndex: 2, explanation: 'The Ganga is the longest river flowing in India.' },
    { question: 'How many states does India have (2024)?', options: ['28', '29', '30', '27'], answerIndex: 0, explanation: 'India has 28 states and 8 union territories.' },
  ]
}

const SYMPTOM_WORDS: [string, string[]][] = [
  ['Fever', ['fever', 'temperature', 'बुखार', 'జ్వరం']],
  ['Headache', ['headache', 'head pain', 'सिरदर्द', 'सिर दर्द', 'తలనొప్పి']],
  ['Cough', ['cough', 'खांसी', 'दగ్గు', 'దగ్గు']],
  ['Cold / runny nose', ['cold', 'runny nose', 'sneez', 'जुकाम', 'జలుబు']],
  ['Body ache', ['body pain', 'body ache', 'बदन दर्द', 'ఒళ్ళు నొప్పులు']],
  ['Stomach pain', ['stomach', 'abdomen', 'पेट दर्द', 'కడుపు నొప్పి']],
  ['Vomiting', ['vomit', 'उल्टी', 'వాంతి']],
  ['Nausea', ['nausea', 'जी मिचला', 'వికారం']],
  ['Dizziness', ['dizzy', 'dizziness', 'चक्कर', 'కళ్లు తిరగ']],
  ['Breathing difficulty', ['breath', 'सांस', 'ఊపిరి']],
  ['Chest pain', ['chest pain', 'सीने में दर्द', 'ఛాతీ నొప్పి']],
  ['Sore throat', ['throat', 'गले', 'గొంతు']],
  ['Diarrhoea', ['diarrh', 'loose motion', 'दस्त', 'విరేచనాలు']],
  ['Fatigue', ['tired', 'weak', 'fatigue', 'कमजोरी', 'థకావట', 'నీరసం']],
]

export function ruleBasedHealthSummary(text: string) {
  const lower = text.toLowerCase()
  const symptoms = SYMPTOM_WORDS.filter(([, words]) => words.some((w) => lower.includes(w))).map(([name]) => name)
  const durationMatch = lower.match(
    /(\d+|one|two|three|four|five|six|seven|a few)\s*(day|days|week|weeks|month|months|hour|hours|दिन|हफ्ते|రోజులు|రోజు|వారం)/,
  )
  const severity: 'mild' | 'moderate' | 'severe' | null = /severe|very bad|unbearable|बहुत|తీవ్ర/.test(lower)
    ? 'severe'
    : /moderate|quite|काफी/.test(lower)
      ? 'moderate'
      : /mild|slight|थोड़ा|కొంచెం/.test(lower)
        ? 'mild'
        : null
  const duration = durationMatch ? durationMatch[0] : null
  const summary = [
    `Patient-reported symptoms: ${symptoms.length ? symptoms.join(', ') : 'see description'}.`,
    duration ? `Duration: ${duration}.` : 'Duration: not specified.',
    severity ? `Self-reported severity: ${severity}.` : 'Severity: not specified.',
    `Patient description: "${text.trim()}"`,
  ].join('\n')
  return { symptoms, duration, severity, notes: null as string | null, summary }
}

export const COMPLAINT_CATEGORY_LABEL: Record<string, string> = {
  water: 'Water supply',
  electricity: 'Electricity',
  roads: 'Roads',
  sanitation: 'Sanitation',
  streetlights: 'Streetlights',
  other: 'Other',
}

export function templateComplaintDraft(input: {
  category: string
  title: string
  description: string
  location: string
  name?: string | null
}) {
  const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  return `To,
The Concerned Officer,
${COMPLAINT_CATEGORY_LABEL[input.category] ?? 'Civic'} Department,
${input.location}

Date: ${date}

Subject: Complaint regarding ${input.title}

Respected Sir/Madam,

I wish to bring to your attention the following issue in our area:

${input.description}

Location: ${input.location}

I request you to kindly look into this matter and take the necessary action at the earliest. I am available to provide any further details required.

Thank you.

Yours faithfully,
${input.name || '[Your name]'}
[Your phone number]`
}
