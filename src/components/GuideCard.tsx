import {
  ShieldCheck,
  Leaf,
  UsersRound,
  HeartPulse,
  CookingPot,
  ChartNoAxesCombined,
  Heart,
  Sprout,
  Scale,
  Cross,
  Sun,
  Timer,
  House,
  Plane,
  MessagesSquare,
  Compass,
  BookOpen,
  Bookmark,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react'
import { useLocale, type GuideView } from '../context/LocaleContext'
import { contentStats } from '../data/content'

const symbols: Record<string, [LucideIcon, string]> = {
  'first-times': [Compass, 'blue'],
  'social-anxiety': [MessagesSquare, 'violet'],
  'avoid-scams': [ShieldCheck, 'green'],
  'live-well': [Leaf, 'orange'],
  'get-along': [UsersRound, 'sky'],
  longevity: [HeartPulse, 'pink'],
  cooking: [CookingPot, 'orange'],
  investing: [ChartNoAxesCombined, 'green'],
  love: [Heart, 'pink'],
  'level-up': [Sprout, 'green'],
  'law-rights': [Scale, 'violet'],
  emergency: [Cross, 'red'],
  mind: [Sun, 'orange'],
  productivity: [Timer, 'blue'],
  family: [House, 'pink'],
  travel: [Plane, 'sky'],
}

export function SymbolTile({ slug }: { slug: string }) {
  const [Icon, color] = symbols[slug] ?? [BookOpen, 'blue']
  return (
    <span className={'symbol ' + color} aria-hidden>
      <Icon size="57%" strokeWidth={2.1} />
    </span>
  )
}

export function Stats({ slug }: { slug: string }) {
  const { t } = useLocale()
  const { count, sections } = contentStats[slug]
  return (
    <span className="stats">
      {sections} {t('catalog.section')} · {count} {t('content.items')}
    </span>
  )
}

export function GuideCard({
  guide,
  saved,
  toggle,
}: {
  guide: GuideView
  saved: boolean
  toggle: () => void
}) {
  const { t } = useLocale()
  const label = t(saved ? 'catalog.unsave' : 'catalog.save') + ' ' + guide.name
  return (
    <article className="guide-card">
      <a href={'#/guide/' + guide.slug}>
        <SymbolTile slug={guide.slug} />
        <h3>{guide.name}</h3>
        <p>{guide.desc}</p>
        <div className="guide-foot">
          <Stats slug={guide.slug} />
          <ChevronRight size={17} aria-hidden />
        </div>
      </a>
      <button
        className="save icon-button"
        aria-pressed={saved}
        title={label}
        aria-label={label}
        onClick={toggle}
      >
        <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
      </button>
    </article>
  )
}
