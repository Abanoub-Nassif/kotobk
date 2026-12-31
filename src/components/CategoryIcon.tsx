import {
  Ghost, Search, Fingerprint, Swords, ScrollText, Rocket, BookOpen,
  Lightbulb, GraduationCap, Globe, Library, Film, Landmark, Feather, Compass,
} from 'lucide-react'
import type { ComponentType } from 'react'

type IconType = ComponentType<{ className?: string; strokeWidth?: number }>

// التصنيفات بتيجي من الداتا بالاسم أو الـ slug — بنطابق كلمات مفتاحية
const byKey: Record<string, IconType> = {
  horror: Ghost,
  رعب: Ghost,
  mystery: Search,
  غموض: Search,
  detective: Fingerprint,
  بوليسي: Fingerprint,
  adventure: Swords,
  مغامرات: Swords,
  history: ScrollText,
  تاريخ: ScrollText,
  'sci-fi': Rocket,
  sci: Rocket,
  خيال: Rocket,
  novels: BookOpen,
  روايات: BookOpen,
  'self-help': Lightbulb,
  تطوير: Lightbulb,
  education: GraduationCap,
  تعليم: GraduationCap,
  culture: Globe,
  ثقافة: Globe,
  poetry: Feather,
  شعر: Feather,
  philosophy: Compass,
  فلسفة: Compass,
  art: Film,
  فن: Film,
  religion: Landmark,
  دين: Landmark,
  default: Library,
}

export function categoryIcon(icon?: string | null, slug?: string | null) {
  const needle = (slug || icon || '').toLowerCase().trim()
  if (needle && byKey[needle]) return byKey[needle]
  const hit = Object.keys(byKey).find((k) => k !== 'default' && needle.includes(k))
  return hit ? byKey[hit] : Library
}

export default categoryIcon
