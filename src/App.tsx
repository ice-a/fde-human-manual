import { useEffect } from 'react'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { LocaleProvider } from './context/LocaleContext'
import { useHashRoute } from './hooks/useHashRoute'
import { About } from './pages/About'
import { Sites } from './pages/Sites'
import { Guide } from './pages/Guide'
import { Home } from './pages/Home'

function Router() {
  const route = useHashRoute()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [route.page, route.slug, route.itemId])

  return (
    <>
      <Header page={route.page} />
      <main id="main">
        {(route.page === 'home' || route.page === 'saved') && (
          <Home key={route.page} savedOnly={route.page === 'saved'} />
        )}
        {route.page === 'guide' && (
          <Guide key={JSON.stringify(route)} slug={route.slug} itemId={route.itemId} />
        )}
        {route.page === 'about' && <About />}
        {route.page === 'sites' && <Sites key={route.slug || 'sites'} repos={route.slug === 'repos'} />}
        {route.page === 'missing' && <Guide />}
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <LocaleProvider>
      <Router />
    </LocaleProvider>
  )
}
