import local from '../../sites.json'

const SITES_URL =
  'https://gist.githubusercontent.com/ice-a/0160c8ccd7781e3c88d33ed7bcbe6dc5/raw/sites.json'

export interface SiteItem {
  name: string
  nameEn?: string
  url?: string
  desc?: string
  descEn?: string
  icon?: string
  repo?: string
  forkOf?: string
  pages?: string
}

export interface SiteGroup {
  name: string
  nameEn?: string
  items: SiteItem[]
}

export interface SitesData {
  title: string
  titleEn?: string
  description: string
  descriptionEn?: string
  groups: SiteGroup[]
}

export const fallbackSites: SitesData = local
export const pagesHost = 'ice-a.github.io'

// The previous Gist still lists removed sites. Match by address, not by translated title.
const retired = [
  'https://home.020417.xyz/', 'https://pan.020417.xyz/', 'https://md.lideshan.cn/',
  'https://sport.hlds.fun/', 'https://xiaoyao-travel.vercel.app/',
  'https://ice-a.github.io/less_is_more_cn/', 'https://ice-a.github.io/less_is_more_cn/feed.rss',
  'https://ice-a.github.io/ios-deals/',
]

function urlKey(value: string) {
  const url = new URL(value)
  if (url.hostname === 'www.020417.xyz') url.hostname = '020417.xyz'
  url.hash = ''
  return url.href.replace(/\/$/, '')
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function readSite(value: unknown): SiteItem | undefined {
  if (!isRecord(value) || typeof value.name !== 'string' || !value.name.trim()) return
  if (typeof value.url !== 'string' || !URL.canParse(value.url)) return
  const url = new URL(value.url)
  if (url.protocol !== 'https:' || url.username || url.password) return
  const item: SiteItem = { name: value.name.trim(), url: url.href }
  for (const key of ['nameEn', 'desc', 'descEn', 'icon'] as const) {
    if (typeof value[key] === 'string') item[key] = value[key]
  }
  if (typeof value.repo === 'string' && /^ice-a\/[\w-][\w.-]*$/.test(value.repo)) {
    item.repo = value.repo
    if (value.pages === 'https://' + pagesHost + '/' + item.repo.split('/')[1] + '/') {
      item.pages = value.pages
    }
  }
  return item
}

// Reserve local aliases and repository links before adding any Gist entries.
export function mergeSites(remote: unknown): SitesData {
  if (!isRecord(remote) || !Array.isArray(remote.groups)) return fallbackSites
  const groups = fallbackSites.groups.map((group) => ({ ...group, items: [...group.items] }))
  const seen = new Set(retired.map(urlKey))
  function reserve(item: SiteItem) {
    const keys = item.url ? [urlKey(item.url)] : []
    if (item.pages) keys.push(urlKey(item.pages))
    if (item.repo) keys.push('https://github.com/' + item.repo)
    if (keys.some((key) => seen.has(key))) return false
    keys.forEach((key) => seen.add(key))
    return true
  }
  for (const group of groups) group.items.forEach(reserve)
  for (const group of remote.groups) {
    if (!isRecord(group) || typeof group.name !== 'string' || !Array.isArray(group.items)) continue
    const name = group.name.trim()
    const existing = groups.find((g) => g.name === name)
    if (!name || group.archive) continue
    const items = group.items.map(readSite).filter((item): item is SiteItem => !!item && reserve(item))
    if (!items.length) continue
    if (existing) existing.items.push(...items)
    else groups.push({ name, nameEn: typeof group.nameEn === 'string' ? group.nameEn : name, items })
  }
  return { ...fallbackSites, groups }
}

export async function loadSites(signal: AbortSignal): Promise<SitesData> {
  try {
    const response = await fetch(SITES_URL, { cache: 'no-store', signal, referrerPolicy: 'no-referrer' })
    return response.ok ? mergeSites(await response.json()) : fallbackSites
  } catch {
    return fallbackSites
  }
}

export function filterSites(groups: SiteGroup[], query: string, category: string, source: string) {
  const words = query.toLowerCase().trim().split(/\s+/)
  return groups
    .filter((group) => !category || category === group.name)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (source === 'fork' && !item.forkOf) return false
        if (source === 'original' && item.forkOf) return false
        if (source === 'web' && !item.url) return false
        if (source === pagesHost && !item.pages && !item.url?.startsWith('https://' + pagesHost + '/')) return false
        if (source === '020417.xyz' && !item.url?.match(/^https:\/\/(?:[\w-]+\.)*020417\.xyz\//)) return false
        const text = [
          group.name, group.nameEn, item.name, item.nameEn, item.desc, item.descEn,
          item.url, item.repo && 'https://github.com/' + item.repo, item.pages, item.forkOf,
        ].join(' ').toLowerCase()
        return words.every((word) => text.includes(word))
      }),
    }))
    .filter((group) => group.items.length)
}
