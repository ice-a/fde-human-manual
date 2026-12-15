import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { GuideContent } from './src/data/content'

function searchIndex(): Plugin {
  return {
    name: 'handbook-search',
    resolveId(id) {
      if (/^virtual:entries-(en|zh)$/.test(id)) return '\0' + id
    },
    load(id) {
      if (!id.startsWith('\0virtual:entries-')) return
      const locale = id.endsWith('-en') ? 'en' : 'zh-CN'
      const read = (file: string) => {
        const path = resolve('src/data/content', file + '.json')
        this.addWatchFile(path)
        return JSON.parse(readFileSync(path, 'utf8'))
      }
      const entries = Object.keys(read('manifest')).flatMap((slug) => {
        const guide: GuideContent = read(slug + '.' + locale)
        return guide.sections.flatMap((section) =>
          section.items.map((item) => ({
            slug,
            id: item.id,
            title: item.title,
            section: section.title,
            core: item.core?.slice(0, 160) ?? '',
            tags: item.tags ?? [],
          })),
        )
      })
      return 'export default ' + JSON.stringify(entries)
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), searchIndex()],
  build: { outDir: 'dist', emptyOutDir: true },
})
