import { useEffect, useMemo, useState } from 'react'
import { Bookmark, ChevronRight, LayoutGrid, List, SearchX } from 'lucide-react'
import { GuideCard, SymbolTile } from '../components/GuideCard'
import { Hitokoto } from '../components/Hitokoto'
import { Search } from '../components/Search'
import { VotePanel } from '../components/VotePanel'
import { useLocale } from '../context/LocaleContext'
import { contentStats } from '../data/content'
import { findEntries, itemLink, loadIndex, normalize, type SearchEntry } from '../data/search'
import { usePreference } from '../hooks/usePreference'

const quickLinks = [
  ['hero.flight', 'first-times', '0-1'],
  ['hero.metro', 'first-times', '1-1'],
  ['hero.hospital', 'first-times', '4-1'],
  ['hero.social', 'social-anxiety', '1-4'],
]
const total = Object.values(contentStats).reduce((n, v) => n + v.count, 0)

function Results({ query }: { query: string }) {
  const { locale, content, t } = useLocale()
  const [index, setIndex] = useState<SearchEntry[]>()
  const [error, setError] = useState(false)
  const [limit, setLimit] = useState(12)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let active = true
    setError(false)
    loadIndex(locale)
      .then((rows) => {
        if (active) setIndex(rows)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [locale, attempt])
  const hits = useMemo(() => findEntries(index ?? [], query), [index, query])
  const guides = content.guides.filter((g) =>
    normalize(g.name + ' ' + g.en).includes(normalize(query) || query),
  )
  const count = hits.length + guides.length
  return (
    <section>
      <div className="section-title">
        <h2>{t('catalog.results')}</h2>
        <span role="status">{index ? count : t(error ? 'content.loadError' : 'content.loading')}</span>
      </div>
      {error && (
        <button className="btn" onClick={() => retry(attempt + 1)}>
          {t('catalog.retry')}
        </button>
      )}
      {index && !count && (
        <p className="empty">
          <SearchX />
          {t('content.noResults')}
        </p>
      )}
      <div className="row-group">
        {guides.map((g) => (
          <a className="result" key={g.slug} href={'#/guide/' + g.slug}>
            <SymbolTile slug={g.slug} />
            <div>
              <strong>{g.name}</strong>
              <p>{g.desc}</p>
            </div>
            <ChevronRight />
          </a>
        ))}
        {hits.slice(0, limit).map(({ item }) => (
          <a className="result" key={item.slug + '/' + item.id} href={itemLink(item.slug, item.id)}>
            <SymbolTile slug={item.slug} />
            <div>
              <strong>{item.title}</strong>
              <p>
                {content.guides.find((g) => g.slug === item.slug)?.name} · {item.section}
              </p>
            </div>
            <ChevronRight />
          </a>
        ))}
      </div>
      {limit < hits.length && (
        <button className="btn more" onClick={() => setLimit(limit + 24)}>
          {t('catalog.more')}
        </button>
      )}
    </section>
  )
}

export function Home({ savedOnly }: { savedOnly: boolean }) {
  const { t, content, locale } = useLocale()
  const [query, setQuery] = useState('')
  const [view, setView] = usePreference('manual-layout', 'grid')
  const [saved, setSaved] = usePreference<string[]>('manual-saved', [])
  const priority: Record<string, number> = { 'first-times': 0, 'social-anxiety': 1 }
  const guides = [...content.guides]
    .sort((a, b) => (priority[a.slug] ?? 2) - (priority[b.slug] ?? 2))
    .filter((g) => !savedOnly || saved.includes(g.slug))
  const searching = !!query.trim()
  const Title = savedOnly ? 'h1' : 'h2'

  return (
    <>
      {!savedOnly && (
        <section className="hero">
          <div className="wrap">
            <div className="intro">
              <h1>{content.site.name}</h1>
              <p>{content.site.slogan}</p>
            </div>
            <div className="lookup">
              <Search value={query} change={setQuery} label={t('hero.search')} shortcut />
              <div className="quick">
                {quickLinks.map(([label, slug, id]) => (
                  <a key={label} href={itemLink(slug, slug + '-' + id)}>
                    {t(label)}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
      <div className="wrap catalog">
        {searching ? (
          <Results key={locale} query={query} />
        ) : (
          <>
            <div className="section-title">
              <Title>{t(savedOnly ? 'nav.saved' : 'catalog.title')}</Title>
              <span>
                {guides.length} {t('catalog.volume')}
                {!savedOnly && ' · ' + total.toLocaleString(locale) + ' ' + t('content.items')}
              </span>
              <div className="segments">
                {(['grid', 'list'] as const).map((mode) => {
                  const Icon = mode === 'grid' ? LayoutGrid : List
                  return (
                    <button
                      key={mode}
                      aria-label={t('catalog.' + mode)}
                      title={t('catalog.' + mode)}
                      aria-pressed={mode === view}
                      onClick={() => setView(mode)}
                    >
                      <Icon size={18} />
                    </button>
                  )
                })}
              </div>
            </div>
            <div className={'guides ' + view}>
              {guides.map((guide) => (
                <GuideCard
                  guide={guide}
                  key={guide.slug}
                  saved={saved.includes(guide.slug)}
                  toggle={() =>
                    setSaved(
                      saved.includes(guide.slug)
                        ? saved.filter((s) => s !== guide.slug)
                        : [...saved, guide.slug],
                    )
                  }
                />
              ))}
            </div>
            {!guides.length && (
              <div className="empty">
                <Bookmark />
                {t('catalog.empty')}
                <a className="btn" href="#/">
                  {t('catalog.all')}
                </a>
              </div>
            )}
            {!savedOnly && (
              <>
                <Hitokoto />
                <VotePanel />
              </>
            )}
          </>
        )}
      </div>
    </>
  )
}
