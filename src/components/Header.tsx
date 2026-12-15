import { useEffect, useState } from 'react'
import { BookOpen, Bookmark, Github, Globe, Info, Moon, Sun } from 'lucide-react'
import { useLocale } from '../context/LocaleContext'
import { usePreference } from '../hooks/usePreference'
import { LanguageSwitcher } from './LanguageSwitcher'

export function Header({ page }: { page: string }) {
  const { t, content } = useLocale()
  const [theme, setTheme] = usePreference<'light' | 'dark' | null>('manual-theme', null)
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  const dark = theme ? theme === 'dark' : systemDark
  const next = dark ? 'light' : 'dark'
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSystemDark(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  const links = [
    ['home', 'nav.guide', BookOpen],
    ['saved', 'nav.saved', Bookmark],
    ['sites', 'nav.sites', Globe],
    ['about', 'nav.about', Info],
  ] as const
  return (
    <header className="site-header">
      <div className="wrap bar">
        <a className="brand" href="#/">
          <img width="34" height="34" alt="" src="./favicon.svg" />
          {content.site.name}
        </a>
        <nav className="site-nav" aria-label={content.site.name}>
          {links.map(([key, label, Icon]) => (
            <a
              key={key}
              href={key === 'home' ? '#/' : '#/' + key}
              aria-current={(page === 'guide' ? 'home' : page) === key ? 'page' : undefined}
            >
              <Icon size={18} aria-hidden />
              {t(label)}
            </a>
          ))}
        </nav>
        <div className="tools">
          <a
            className="icon-button github"
            aria-label="GitHub"
            title="GitHub"
            href={content.site.repo}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={20} />
          </a>
          <button
            className="icon-button"
            aria-label={t('theme.' + next)}
            title={t('theme.' + next)}
            onClick={() => setTheme(next)}
          >
            {dark ? <Sun size={20} /> : <Moon size={19} />}
          </button>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  )
}
