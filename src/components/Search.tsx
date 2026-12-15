import { Search as Lens, XCircle } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useLocale } from '../context/LocaleContext'

export function Search({
  value,
  change,
  label,
  shortcut = false,
}: {
  value: string
  change: (text: string) => void
  label: string
  shortcut?: boolean
}) {
  const { t } = useLocale()
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!shortcut) return
    function focus(e: KeyboardEvent) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement)
        return
      e.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', focus)
    return () => window.removeEventListener('keydown', focus)
  }, [shortcut])
  return (
    <div className="search">
      <Lens size={21} aria-hidden />
      <input
        ref={input}
        type="search"
        value={value}
        placeholder={label}
        aria-label={label}
        onChange={(e) => change(e.target.value)}
      />
      {value ? (
        <button
          className="icon-button"
          onClick={() => {
            change('')
            input.current?.focus()
          }}
          title={t('catalog.clear')}
          aria-label={t('catalog.clear')}
        >
          <XCircle size={18} />
        </button>
      ) : (
        shortcut && <kbd>/</kbd>
      )}
    </div>
  )
}
