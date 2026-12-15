import { useEffect, useState } from 'react'
import {
  ArrowUpRight, Bell, BookOpen, BookText, ChartNoAxesCombined, ChevronDown, Clipboard,
  CodeXml, Compass, FolderOpen, Gamepad2, GitFork, Github, Globe, Image, LayoutGrid, Link,
  ListChecks, MessagesSquare, Network, Package, PenLine, Plane, Rss, ScanSearch, Server,
  Tag, TrendingUp, Tv, Youtube, type LucideIcon,
} from 'lucide-react'
import { useLocale } from '../context/LocaleContext'
import { Search } from '../components/Search'
import { fallbackSites, filterSites, loadSites, pagesHost, type SiteItem } from '../data/sites'

const symbols: Record<string, [LucideIcon, string]> = {
  game: [Gamepad2, 'green'], compass: [Compass, 'green'], book: [BookOpen, 'orange'],
  layout: [LayoutGrid, 'violet'], journal: [BookText, 'sky'], github: [Github, 'graphite'],
  check: [ListChecks, 'green'], box: [Package, 'orange'], pen: [PenLine, 'blue'],
  clip: [Clipboard, 'sky'], bell: [Bell, 'violet'], tag: [Tag, 'pink'],
  chat: [MessagesSquare, 'blue'], network: [Network, 'green'], chart: [ChartNoAxesCombined, 'orange'],
  trending: [TrendingUp, 'violet'], server: [Server, 'blue'], link: [Link, 'green'],
  image: [Image, 'pink'], rss: [Rss, 'orange'], scan: [ScanSearch, 'sky'], globe: [Globe, 'blue'],
  plane: [Plane, 'sky'], video: [Tv, 'pink'], play: [Youtube, 'red'], code: [CodeXml, 'violet'],
}

function SiteCard({ item, repos }: { item: SiteItem; repos: boolean }) {
  const { locale, t } = useLocale()
  const en = locale === 'en'
  const title = en ? item.nameEn || item.name : item.name
  const description = en ? item.descEn || item.desc : item.desc
  const repository = item.repo && 'https://github.com/' + item.repo
  const href = repos ? repository : item.url
  const other = repos ? item.url : repository
  const otherLabel = t(repos ? 'sites.website' : 'sites.code')
  const OtherIcon = repos ? Globe : Github
  const [Icon, color] = symbols[item.icon && Object.hasOwn(symbols, item.icon) ? item.icon : 'globe']
  if (!href) return null
  const { hostname, pathname } = new URL(href)
  const address = hostname === pagesHost || pathname.endsWith('.rss')
    ? hostname + pathname.replace(/\/$/, '')
    : hostname.replace(/^www\./, '')

  return (
    <article className="site-card">
      <h3>
        <span className={'symbol ' + color} aria-hidden><Icon size={22} /></span>
        <a href={href} target="_blank" rel="noreferrer">
          {title}
          <ArrowUpRight size={18} aria-hidden />
        </a>
      </h3>
      {description && <p className="site-card__desc">{description}</p>}
      {repos && item.forkOf && (
        <p className="site-card__fork">
          <GitFork size={14} aria-hidden /> {t('sites.forkOf')} {item.forkOf}
        </p>
      )}
      <div className="site-card__links">
        <span className="site-card__url">{repos ? item.repo : address}</span>
        {other && (
          <a
            className="site-code link"
            href={other}
            target="_blank"
            rel="noreferrer"
            title={other}
            aria-label={otherLabel + ': ' + item.repo}
          >
            <OtherIcon size={15} aria-hidden />
            {otherLabel}
          </a>
        )}
      </div>
    </article>
  )
}

export function Sites({ repos }: { repos: boolean }) {
  const { locale, t } = useLocale()
  const [data, setData] = useState(fallbackSites)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [source, setSource] = useState('')
  const en = locale === 'en'

  useEffect(() => {
    const controller = new AbortController()
    void loadSites(controller.signal).then((value) => {
      if (!controller.signal.aborted) setData(value)
    })
    return () => controller.abort()
  }, [])

  const all = data.groups.flatMap((group) => group.items)
  const visible = data.groups
    .map((group) => ({ ...group, items: group.items.filter((item) => repos ? item.repo : item.url) }))
    .filter((group) => group.items.length)
  const groups = filterSites(visible, query, category, source)
  const total = groups.reduce((n, group) => n + group.items.length, 0)
  const filtered = Boolean(query || source || category)
  const unit = repos ? t('sites.repoCount') : t('sites.count')
  const views = [
    { href: '#/sites', label: t('sites.websites'), Icon: Globe, count: all.filter((item) => item.url).length },
    { href: '#/sites/repos', label: t('sites.repos'), Icon: Github, count: all.filter((item) => item.repo).length },
  ]

  function reset() {
    setQuery('')
    setCategory('')
    setSource('')
  }

  return (
    <section className="page wrap directory">
      <div className="directory-head">
        <h1>{en ? data.titleEn || data.title : data.title}</h1>
        <nav className="directory-views" aria-label={t('nav.sites')}>
          {views.map(({ href, label, Icon, count }, index) => (
            <a key={href} href={href} aria-current={index === Number(repos) ? 'page' : undefined}>
              <Icon size={17} aria-hidden />
              {label} <span>{count}</span>
            </a>
          ))}
        </nav>
      </div>
      <div className="directory-tools">
        <Search value={query} change={setQuery} label={t(repos ? 'sites.repoSearch' : 'sites.search')} shortcut />
        <label>
          <FolderOpen size={18} aria-hidden />
          <select aria-label={t('sites.category')} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">{t('sites.category')}</option>
            {visible.map((group) => (
              <option value={group.name} key={group.name}>{en ? group.nameEn || group.name : group.name}</option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden />
        </label>
        <label>
          {repos ? <GitFork size={18} aria-hidden /> : <Globe size={18} aria-hidden />}
          <select aria-label={t('sites.source')} value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="">{t('sites.source')}</option>
            {repos ? (
              <>
                <option value="original">{t('sites.original')}</option>
                <option value="fork">{t('sites.fork')}</option>
                <option value="web">{t('sites.hasWebsite')}</option>
              </>
            ) : (
              <>
                <option value={pagesHost}>GitHub Pages</option>
                <option value="020417.xyz">020417.xyz</option>
              </>
            )}
          </select>
          <ChevronDown size={16} aria-hidden />
        </label>
      </div>
      <div className="directory-result">
        <span role="status">{total} {en && total === 1 ? (repos ? 'repository' : 'site') : unit}</span>
        {filtered && <button className="link" onClick={reset}>{t('sites.reset')}</button>}
      </div>
      {!groups.length && <p className="empty">{t('content.noResults')}</p>}

      {groups.map((group) => (
        <section className="sites-group" key={group.name}>
          <div className="content-section__head">
            <h2>{en ? group.nameEn || group.name : group.name}</h2>
            <span className="content-section__count">{group.items.length}</span>
          </div>
          <div className="sites-grid">
            {group.items.map((item) => <SiteCard key={item.repo || item.url} item={item} repos={repos} />)}
          </div>
        </section>
      ))}
      <a className="btn" href="#/">{t('closing2.link')}</a>
    </section>
  )
}
