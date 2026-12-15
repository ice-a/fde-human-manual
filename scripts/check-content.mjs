import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const read = (name) =>
  JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url), 'utf8'))
const manifest = read('content/manifest')
assert.equal(read('locales/en').guides.length, Object.keys(manifest).length)
let total = 0
for (const [slug, stats] of Object.entries(manifest)) {
  let ids
  for (const locale of ['zh-CN', 'en']) {
    const key = slug + '.' + locale
    const data = read('content/' + key)
    assert.equal(data.slug, slug, key)
    assert.equal(data.sections.length, stats.sections, key)
    const items = data.sections.flatMap((s) => s.items)
    const current = items.map((i) => i.id)
    assert.equal(items.length, stats.count, key)
    assert.equal(new Set(current).size, stats.count, key)
    if (ids) assert.deepEqual(current, ids, key)
    ids = current
    if (['first-times', 'social-anxiety'].includes(slug)) {
      assert.equal(new Set(items.map((i) => i.title)).size, items.length, key)
      for (const item of items) {
        assert.ok(item.title && item.core && item.tags?.length && item.body?.length >= 3, item.id)
        assert.ok(item.body.at(-1).startsWith(locale === 'en' ? 'Case: ' : '案例：'), item.id)
        if (item.sourceUrl) assert.equal(new URL(item.sourceUrl).protocol, 'https:')
      }
    }
  }
  total += stats.count
}
console.log(Object.keys(manifest).length + ' bilingual guides, ' + total + ' entries')
