import type { Locale } from './i18n'

export interface SearchEntry {
  slug: string
  id: string
  title: string
  section: string
  core: string
  tags: string[]
}

export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/做(飞机|地铁|高铁|公交)/g, '坐$1')
    .replace(/([该改]?怎么办|怎么走|怎么坐|如何|[，。？?\s])/g, '')
}

export async function loadIndex(locale: Locale): Promise<SearchEntry[]> {
  const file = locale === 'en' ? await import('virtual:entries-en') : await import('virtual:entries-zh')
  return file.default
}

export function findEntries(index: SearchEntry[], query: string) {
  const term = normalize(query) || query.trim().toLowerCase()
  return index
    .map((item) => {
      const title = normalize(item.title)
      const rank =
        title === term
          ? 5
          : title.startsWith(term)
            ? 4
            : title.includes(term)
              ? 3
              : item.tags.some((tag) => normalize(tag).includes(term))
                ? 2
                : normalize(item.section).includes(term) || normalize(item.core).includes(term)
                  ? 1
                  : 0
      return { item, rank }
    })
    .filter((hit) => hit.rank)
    .sort((a, b) => b.rank - a.rank)
}

export function itemLink(slug: string, id: string) {
  return '#/guide/' + slug + '/' + encodeURIComponent(id)
}
