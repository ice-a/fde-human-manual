import { useEffect, useState } from 'react'

export type Route = {
  page: 'home' | 'guide' | 'about' | 'sites' | 'saved' | 'missing'
  slug?: string
  itemId?: string
}

function parseHash(): Route {
  const [page, slug, item] = window.location.hash.replace(/^#\/?/, '').split('/')
  if (page === 'guide' && slug) {
    try {
      return { page, slug, itemId: item ? decodeURIComponent(item) : undefined }
    } catch {
      return { page: 'missing' }
    }
  }
  if (page === 'sites' && slug === 'repos') return { page, slug }
  if (page === 'about' || page === 'sites' || page === 'saved') return { page }
  if (!page) return { page: 'home' }
  return { page: 'missing' }
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(parseHash)
  useEffect(() => {
    const onChange = () => setRoute(parseHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
