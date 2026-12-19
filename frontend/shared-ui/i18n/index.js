import { I18n, setupI18n } from '@lingui/core'

// The backend sends two compiled catalogs. Formatting a missing message in
// English also gives it English plural rules, regardless of the active locale.
class CatalogI18n extends I18n {
  constructor({ locale, messages, english }) {
    // Standalone labels default to singular. Explicit counts take precedence.
    const variables = { count: 1 }
    super({ locale, messages: { [locale]: messages }, variables })
    this.english = setupI18n({ locale: 'en-US', messages: { 'en-US': english }, variables })
  }

  _(descriptor, values, options) {
    const id = typeof descriptor === 'string' ? descriptor : descriptor?.id
    if (!id) return ''
    return Object.hasOwn(this.messages, id)
      ? super._(descriptor, values, options)
      : this.english._(descriptor, values, options)
  }
}

export function createI18n(catalog) {
  return new CatalogI18n(catalog)
}
