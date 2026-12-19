import { describe, expect, it } from 'vitest'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { makeConfig } from '@lingui/conf'
import { createVueExtractor } from '@lingui/extractor-vue'
import PO from 'pofile'
import settings from '../lingui.config.mjs'

const config = makeConfig(settings)
const filename = fileURLToPath(new URL('../shared-ui/i18n/__tests__/LocalizedMessages.vue', import.meta.url))
const extractor = createVueExtractor()
async function extract(code) {
  const messages = []
  await extractor.extract(filename, code, msg => messages.push(msg), { linguiConfig: config })
  return messages
}

describe('Gettext calls in Vue templates', () => {
  it('extracts inline plurals and contexts with their original source locations', async () => {
    const source = await fs.readFile(filename, 'utf8')
    const messages = await extract(source)
    const plural = messages.find(msg => msg.message === '{count, plural, one {# file} other {# files}}')
    const contextual = messages.find(msg => msg.message === 'Open')
    expect(contextual.context).toBe('button')
    expect(plural).toBeDefined()
    expect(path.basename(plural.origin[0])).toBe('LocalizedMessages.vue')
    expect(plural.origin[1]).toBe(source.split('\n').findIndex(line => line.includes('const fileMessage')) + 1)
    const catalog = Object.fromEntries([plural, contextual].map(msg => [msg.id, { ...msg, origin: [msg.origin], translation: '' }]))
    const po = PO.parse(settings.format.serialize(catalog, { locale: 'en-US', sourceLocale: 'en-US', filename: 'frontend.pot' }))
    expect(po.items.find(item => item.msgid === '# file').msgid_plural).toBe('# files')
    expect(po.items.find(item => item.msgid === 'Open').msgctxt).toBe('button')
  })

  it('extracts contextual plurals with distinct IDs', async () => {
    const messages = await extract(`<script setup>
      import { defineMessage } from '@lingui/core/macro'
      const views = defineMessage({ message: '{count, plural, one {View} other {Views}}' })
      const hits = defineMessage({ message: '{count, plural, one {View} other {Views}}', context: 'Article page views' })
    </script>`)
    expect(messages).toHaveLength(2)
    expect(new Set(messages.map(msg => msg.id)).size).toBe(2)
  })
})
