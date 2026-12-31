import { Ghost, Search, Fingerprint, Swords, ScrollText, Rocket, BookOpen, Lightbulb, GraduationCap, Globe, Library, Film, Landmark, Feather, Compass } from 'lucide-react'

// الأيقونات جاية من الداتا كإيموجي أو كمفتاح — بنحوّلها لأيقونة من المكتبة
const byEmoji: Record<string, any> = {
  '': Ghost, '': Search, '': Search, '': Fingerprint, '': Fingerprint,
  '': Swords, '': Swords, '': ScrollText, '': Rocket, '': BookOpen,
  '': BookOpen, '': Lightbulb, '': GraduationCap, '': Globe, '': Globe,
  '': Film, '': Landmark, '': Landmark, '': Feather, '': Feather,
  '': Compass, '': Library, '': Library,
}

const byKey: Record<string, any> = {
  horror: Ghost, mystery: Search, detective: Fingerprint, adventure: Swords,
  history: ScrollText, 'sci-fi': Rocket, novels: BookOpen, 'self-help': Lightbulb,
  education: GraduationCap, culture: Globe, default: Library,
}

export function categoryIcon(icon?: string | null, slug?: string | null) {
  if (icon && byEmoji[icon]) return byEmoji[icon]
  if (icon && byKey[icon]) return byKey[icon]
  if (slug && byKey[slug]) return byKey[slug]
  return Library
}

export default categoryIcon
