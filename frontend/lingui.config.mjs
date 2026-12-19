import { defineConfig } from '@lingui/vue/config'
import { createVueExtractor } from '@lingui/extractor-vue'
import babel from '@lingui/cli/api/extractors/babel'
import { formatter } from '@lingui/format-po-gettext'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  rootDir: fileURLToPath(new URL('..', import.meta.url)),
  sourceLocale: 'en-US',
  locales: ['en-US'], // The maintenance script discovers translated locales from PO files.
  catalogs: [{
    path: '<rootDir>/locales/{locale}/LC_MESSAGES/frontend',
    include: ['<rootDir>/frontend/apps', '<rootDir>/frontend/shared-ui'],
    exclude: ['**/__tests__/**', '**/*.{test,spec,cy}.*', '**/node_modules/**', '**/dist/**'],
  }],
  extractors: [babel, createVueExtractor()],
  compileNamespace: 'json',
  format: formatter({ lineNumbers: true, customHeaderAttributes: { 'Project-Id-Version': 'LibreDesk' } }),
})
