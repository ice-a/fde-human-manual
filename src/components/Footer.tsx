import { ArrowUpRight } from 'lucide-react'
import { useLocale } from '../context/LocaleContext'

export function Footer() {
  const { t, content } = useLocale()
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span>
          © {new Date().getFullYear()} {content.site.name} · {t('footer.credit')}
        </span>
        <a href="#/about">{t('about.title')}</a>
        <a href={content.site.repo} target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight size={14} />
        </a>
      </div>
    </footer>
  )
}
