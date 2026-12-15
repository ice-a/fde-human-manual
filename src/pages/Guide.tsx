import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronsDownUp, ChevronsUpDown, List } from 'lucide-react'
import { SymbolTile, Stats } from '../components/GuideCard'
import { PrincipleCard } from '../components/PrincipleCard'
import { Search } from '../components/Search'
import { useLocale } from '../context/LocaleContext'
import { loadGuideContent, type ContentSection, type ContentItem } from '../data/content'
import { normalize } from '../data/search'

function matches(item: ContentItem, query: string) {
  if (!query) return true
  return [item.title, item.core, item.remember, ...(item.tags ?? []), ...(item.body ?? [])].some(
    (text) => text && normalize(text).includes(query),
  )
}

function Entry({
  item,
  number,
  expanded,
  toggle,
}: {
  item: ContentItem
  number: number
  expanded: boolean
  toggle: () => void
}) {
  const { t } = useLocale()
  return (
    <article className="entry" id={'entry-' + item.id}>
      <h3>
        <button onClick={toggle} aria-expanded={expanded}>
          <span>{String(number).padStart(2, '0')}</span>
          {item.title}
          <ChevronDown size={18} />
        </button>
      </h3>
      {expanded && (
        <div className="entry-body">
          {item.core && <strong>{item.core}</strong>}
          {item.body?.map((text, i) => (
            <p key={i} className={/^(案例：|Case:)/.test(text) ? 'example' : ''}>
              {text}
            </p>
          ))}
          {item.remember && <p className="example">{item.remember}</p>}
          <div className="entry-meta">
            {item.tags?.map((tag, i) => (
              <span key={i}>#{tag}</span>
            ))}
            {item.sourceUrl && /^https?:\/\//.test(item.sourceUrl) && (
              <a className="link" href={item.sourceUrl} target="_blank" rel="noreferrer">
                {t('content.source')}
                <ArrowUpRight size={15} />
              </a>
            )}
          </div>
        </div>
      )}
    </article>
  )
}

export function Guide({ slug, itemId }: { slug?: string; itemId?: string }) {
  const { locale, content, t } = useLocale()
  const guide = content.guides.find((g) => g.slug === slug)
  const [data, load] = useState<ContentSection[]>()
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  const [query, search] = useState('')
  const [open, setOpen] = useState(() => new Set(itemId ? [itemId] : []))
  const [indexOpen, setIndexOpen] = useState(false)
  useEffect(() => {
    if (!guide) return
    let active = true
    load(undefined)
    fail(false)
    search('')
    void loadGuideContent(guide.slug, locale)
      .then((result) => {
        if (!active) return
        if (result) load(result.sections)
        else fail(true)
      })
      .catch(() => {
        if (active) fail(true)
      })
    return () => {
      active = false
    }
  }, [guide, locale, attempt])
  useEffect(() => {
    if (data && itemId) document.getElementById('entry-' + itemId)?.scrollIntoView({ block: 'start' })
  }, [data, itemId])
  const sections = useMemo(() => {
    const q = normalize(query)
    return (data ?? [])
      .map((s) => ({
        ...s,
        items: normalize(s.title).includes(q) ? s.items : s.items.filter((i) => matches(i, q)),
      }))
      .filter((s) => s.items.length)
  }, [data, query])
  if (!guide)
    return (
      <section className="wrap page empty">
        <h1>{t('guide.missing.title')}</h1>
        <p>{t('guide.missing.desc')}</p>
        <a className="btn" href="#/">
          {t('guide.back')}
        </a>
      </section>
    )
  const ids = sections.flatMap((s) => s.items.map((i) => i.id))
  const allOpen = ids.length > 0 && ids.every((id) => open.has(id))
  const intro = !!guide.principles.length && !query.trim()
  const jump = (id: string) => {
    setIndexOpen(false)
    const highlights = document.querySelector<HTMLDetailsElement>('.highlights')
    if (highlights && id.startsWith(guide.slug + '-')) highlights.open = true
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
  }
  return (
    <section className="wrap reader">
      <a href="#/" className="link back">
        <ChevronLeft size={17} />
        {t('guide.back')}
      </a>
      <div className="reader-head">
        <SymbolTile slug={guide.slug} />
        <div>
          <h1>{guide.name}</h1>
          <Stats slug={guide.slug} />
        </div>
      </div>
      <p className="lead">{guide.longDesc}</p>
      <div className="reader-layout">
        <aside>
          <button
            className="mobile-index link"
            onClick={() => setIndexOpen(!indexOpen)}
            aria-expanded={indexOpen}
          >
            <List size={18} />
            {t('guide.index')} <ChevronDown size={15} />
          </button>
          <nav className={indexOpen ? 'show' : ''} aria-label={t('guide.index')}>
            <h2>{t('guide.index')}</h2>
            {intro &&
              guide.principles.map((p, i) => (
                <button key={i} onClick={() => jump(guide.slug + '-' + i)}>
                  {p.title}
                </button>
              ))}
            {sections.map((s, i) => (
              <button key={i} onClick={() => jump('section-' + i)}>
                {s.title}
                <span>{s.items.length}</span>
              </button>
            ))}
          </nav>
        </aside>
        <div className="articles">
          <div className="toolbar">
            <Search label={t('content.search')} value={query} change={search} shortcut />
            <button
              className="link"
              disabled={!ids.length}
              onClick={() => setOpen(new Set(allOpen ? [] : ids))}
            >
              {allOpen ? <ChevronsDownUp size={17} /> : <ChevronsUpDown size={17} />}
              {t(allOpen ? 'content.collapseAll' : 'content.expandAll')}
            </button>
          </div>
          {intro && (
            <details className="highlights">
              <summary>
                {t('content.featured')}
                <ChevronDown size={17} />
              </summary>
              {guide.principles.map((p, i) => (
                <PrincipleCard
                  key={i}
                  principle={p}
                  index={i}
                  slug={guide.slug}
                  rememberLabel={t('principle.remember')}
                />
              ))}
            </details>
          )}
          {failed ? (
            <div className="empty">
              {t('content.loadError')}
              <button className="btn" onClick={() => retry(attempt + 1)}>
                {t('catalog.retry')}
              </button>
            </div>
          ) : !data ? (
            <p className="empty" role="status">
              {t('content.loading')}
            </p>
          ) : (
            !ids.length && (
              <p role="status" className="empty">
                {t('content.noResults')}
              </p>
            )
          )}
          {sections.map((s, i) => (
            <section key={i} id={'section-' + i} className="chapter">
              <h2>
                {s.title}
                <small>
                  {s.items.length} {t('content.items')}
                </small>
              </h2>
              <div className="row-group">
                {s.items.map((item, j) => (
                  <Entry
                    item={item}
                    key={item.id}
                    number={j + 1}
                    expanded={open.has(item.id)}
                    toggle={() => {
                      const next = new Set(open)
                      if (next.has(item.id)) next.delete(item.id)
                      else next.add(item.id)
                      setOpen(next)
                    }}
                  />
                ))}
              </div>
            </section>
          ))}
          <div className="sources">
            {t('guide.source.prefix')} ·{' '}
            {guide.sourceUrl && guide.slug !== 'social-anxiety' ? (
              <a className="link" href={guide.sourceUrl} target="_blank" rel="noreferrer">
                {guide.sourceName}
                <ArrowUpRight size={15} />
              </a>
            ) : (
              guide.sourceName
            )}
            {guide.slug === 'social-anxiety' && (
              <>
                {' '}
                ·{' '}
                <a className="link" href={guide.sourceUrl} target="_blank" rel="noreferrer">
                  {t('guide.theme')}
                  <ArrowUpRight size={15} />
                </a>
              </>
            )}
            <p>{t('guide.source.suffix')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
