import { BookOpen, HeartPulse, Landmark, Store, HandHeart, type LucideIcon } from 'lucide-react'
import type { DictKey } from '@/lib/i18n'

export type ModuleId = 'seva' | 'dukaan' | 'study' | 'elder' | 'health'

export type ModuleDef = {
  id: ModuleId
  href: string
  icon: LucideIcon
  nameKey: DictKey
  descKey: DictKey
  tint: string
  iconTint: string
}

export const MODULES: ModuleDef[] = [
  {
    id: 'seva',
    href: '/seva',
    icon: Landmark,
    nameKey: 'seva',
    descKey: 'sevaDesc',
    tint: 'from-sky-50 to-white',
    iconTint: 'bg-sky-100 text-sky-800',
  },
  {
    id: 'dukaan',
    href: '/dukaan',
    icon: Store,
    nameKey: 'dukaan',
    descKey: 'dukaanDesc',
    tint: 'from-amber-50 to-white',
    iconTint: 'bg-amber-100 text-amber-800',
  },
  {
    id: 'study',
    href: '/study',
    icon: BookOpen,
    nameKey: 'study',
    descKey: 'studyDesc',
    tint: 'from-indigo-50 to-white',
    iconTint: 'bg-indigo-100 text-indigo-800',
  },
  {
    id: 'elder',
    href: '/elder',
    icon: HandHeart,
    nameKey: 'elder',
    descKey: 'elderDesc',
    tint: 'from-teal-50 to-white',
    iconTint: 'bg-teal-100 text-teal-800',
  },
  {
    id: 'health',
    href: '/health',
    icon: HeartPulse,
    nameKey: 'health',
    descKey: 'healthDesc',
    tint: 'from-rose-50 to-white',
    iconTint: 'bg-rose-100 text-rose-800',
  },
]

export function getModule(id: ModuleId) {
  return MODULES.find((m) => m.id === id)!
}
