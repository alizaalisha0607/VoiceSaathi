import { createClient } from '@/lib/supabase/client'

function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toLocaleDateString('en-CA')
}

export async function loadSampleData() {
  const supabase = createClient()
  const today = daysAgo(0)

  const results = await Promise.all([
    supabase.from('complaints').insert([
      {
        category: 'water',
        title: 'No water supply for 3 days',
        description: 'Our lane has had no municipal water supply since Monday morning. Around 40 families are affected.',
        location: 'Lane 4, Ward 12, Kukatpally, Hyderabad',
        status: 'draft',
      },
      {
        category: 'streetlights',
        title: 'Streetlight not working near school',
        description: 'The streetlight outside the government school gate has not worked for two weeks. The road is very dark at night.',
        location: 'Near ZP High School, Main Road, Guntur',
        status: 'ready',
      },
    ]),
    supabase.from('transactions').insert([
      { type: 'sale', amount: 1850, category: 'groceries', description: 'Rice, dal and oil sales', txn_date: today },
      { type: 'sale', amount: 640, category: 'snacks', description: 'Biscuits and namkeen', txn_date: today },
      { type: 'expense', amount: 420, category: 'transport', description: 'Auto fare for wholesale market', txn_date: today },
      { type: 'sale', amount: 2310, category: 'groceries', description: 'Daily sales', txn_date: daysAgo(1) },
      { type: 'expense', amount: 1500, category: 'stock', description: 'Bought 25 kg sugar', txn_date: daysAgo(1) },
      { type: 'sale', amount: 1980, category: 'groceries', description: 'Daily sales', txn_date: daysAgo(2) },
      { type: 'sale', amount: 2650, category: 'groceries', description: 'Festival rush', txn_date: daysAgo(3) },
      { type: 'expense', amount: 800, category: 'utilities', description: 'Electricity bill', txn_date: daysAgo(4) },
      { type: 'sale', amount: 1720, category: 'groceries', description: 'Daily sales', txn_date: daysAgo(5) },
    ]),
    supabase.from('inventory').insert([
      { name: 'Sona Masoori rice', quantity: 45, unit: 'kg', price: 58 },
      { name: 'Toor dal', quantity: 18, unit: 'kg', price: 142 },
      { name: 'Sunflower oil', quantity: 12, unit: 'litre', price: 165 },
      { name: 'Parle-G biscuits', quantity: 60, unit: 'pcs', price: 10 },
    ]),
    supabase.from('reminders').insert([
      { title: 'Take BP tablet', kind: 'medicine', dosage: '1 tablet after breakfast', remind_date: today, remind_time: '08:30', repeat_daily: true },
      { title: 'Evening walk', kind: 'daily', remind_date: today, remind_time: '17:30', repeat_daily: true },
      { title: 'Eye check-up at district hospital', kind: 'appointment', remind_date: daysAgo(-3), remind_time: '10:00' },
    ]),
    supabase.from('emergency_contacts').insert([
      { name: 'Ravi (son)', phone: '+91 98480 00000', relation: 'Son' },
      { name: 'Dr. Lakshmi', phone: '+91 90000 11111', relation: 'Family doctor' },
    ]),
  ])

  const failed = results.find((r) => r.error)
  if (failed?.error) throw new Error(failed.error.message)
}
