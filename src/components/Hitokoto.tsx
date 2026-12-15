import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { fallbackQuotes, type Quote } from '../data/quotes'
import { useLocale } from '../context/LocaleContext'

export function Hitokoto() {
  const { t, locale, content } = useLocale()
  const [quote, setQuote] = useState<Quote>(fallbackQuotes[0])
  const [index, setIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const en = locale === 'en'
  const english = content.guides.flatMap((g) =>
    g.principles.map((p) => ({ text: p.remember, from: g.name })),
  )
  useEffect(() => {
    if (en) return
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 5000)
    let active = true
    setLoading(true)
    fetch('https://v1.hitokoto.cn/?encode=json', { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw Error()
        const data = await response.json()
        if (!data.hitokoto) throw Error()
        if (active)
          setQuote({
            text: data.hitokoto,
            from: [data.from_who, data.from].filter(Boolean).join(' · ') || '一言',
          })
      })
      .catch(() => {
        if (active) setQuote(fallbackQuotes[index % fallbackQuotes.length])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [en, index])
  const current = en ? english[index % english.length] : quote
  return (
    <section className="quote-wrap">
      <div className="quote-card" aria-live="polite">
        <span className="quote-card__tab">{t('quote.tab')}</span>
        <p className="quote-card__text">{current.text}</p>
        <span className="quote-card__from">{current.from}</span>
        <div className="quote-card__foot">
          <button
            className="quote-card__refresh"
            disabled={!en && loading}
            onClick={() => setIndex((i) => i + 1)}
          >
            <RefreshCw size={15} /> {t('quote.refresh')}
          </button>
        </div>
      </div>
    </section>
  )
}
