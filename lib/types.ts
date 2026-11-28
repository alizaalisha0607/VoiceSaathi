export type Profile = {
  id: string
  full_name: string | null
  preferred_language: 'en' | 'hi' | 'te'
  phone: string | null
  city: string | null
}

export type ComplaintCategory = 'water' | 'electricity' | 'roads' | 'sanitation' | 'streetlights' | 'other'
export type ComplaintStatus = 'draft' | 'ready' | 'filed_offline' | 'resolved'

export type Complaint = {
  id: string
  category: ComplaintCategory
  title: string
  description: string
  location: string
  draft: string | null
  status: ComplaintStatus
  created_at: string
  updated_at: string
}

export type Transaction = {
  id: string
  type: 'sale' | 'expense'
  amount: number
  category: string
  description: string | null
  txn_date: string
  created_at: string
}

export type InventoryItem = {
  id: string
  name: string
  quantity: number
  unit: string
  price: number
  updated_at: string
}

export type StudyEntry = {
  id: string
  subject: string
  question: string
  answer: string
  mode: 'ai' | 'demo'
  created_at: string
}

export type QuizResult = {
  id: string
  subject: string
  topic: string
  score: number
  total: number
  created_at: string
}

export type Reminder = {
  id: string
  title: string
  kind: 'daily' | 'medicine' | 'appointment'
  dosage: string | null
  remind_date: string
  remind_time: string
  repeat_daily: boolean
  completed: boolean
  notes: string | null
  created_at: string
}

export type EmergencyContact = {
  id: string
  name: string
  phone: string
  relation: string | null
}

export type HealthSummary = {
  id: string
  raw_input: string
  symptoms: string[]
  duration: string | null
  severity: 'mild' | 'moderate' | 'severe' | null
  notes: string | null
  summary: string
  created_at: string
}
