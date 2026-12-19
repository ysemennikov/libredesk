// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { createLingui } from '@lingui/vue'
import { createApp, nextTick } from 'vue'
import { createCompiledCatalog } from '@lingui/cli/api'
import { generateMessageId } from '@lingui/message-utils/generateMessageId'
import { createI18n } from './index'
import ToolApprovalDetails from '../../apps/main/src/features/conversation/ToolApprovalDetails.vue'
import Messages from './__tests__/LocalizedMessages.vue'
import french from '../../../locales/fr-FR/LC_MESSAGES/frontend.json'
import english from '../../../locales/en-US/LC_MESSAGES/frontend.json'
import { reportsNavItems, contactNavItems, adminNavItems } from '../../apps/main/src/constants/navigation'

const files = '{count, plural, one {# file} other {# files}}'
const id = generateMessageId
function compile(locale, messages) {
  const result = createCompiledCatalog(locale, messages, { namespace: 'json', strict: true })
  expect(result.errors).toEqual([])
  return JSON.parse(result.source).messages
}
const source = compile('en-US', {
  [id('Hello {name}')]: 'Hello {name}',
  [id(files)]: files,
  [id('Open', 'button')]: 'Open',
})
let app, element
afterEach(() => { app?.unmount(); app = undefined; element?.remove() })

describe('Lingui Vue integration', () => {
  it('renders inline messages, variables, plurals and contexts, and reacts to locale changes', async () => {
    const translated = compile('fr-FR', {
      [id('Hello {name}')]: 'Bonjour {name}',
      [id(files)]: '{count, plural, one {# fichier} other {# fichiers}}',
      [id('Open', 'button')]: 'Ouvrir',
    })
    const plugin = createI18n({ locale: 'fr-FR', messages: translated, english: source })
    element = document.createElement('div')
    document.body.append(element)
    app = createApp(Messages, { displayName: '<img src=x onerror=alert(1)>', count: 2 })
    app.use(createLingui({ i18n: plugin })).mount(element)
    expect(element.textContent).toContain('Bonjour <img src=x onerror=alert(1)>')
    expect(element.querySelector('img')).toBeNull()
    expect(element.textContent).toContain('2 fichiers')
    expect(element.querySelector('button').textContent).toBe('Ouvrir')
    plugin.loadAndActivate({ locale: 'en-US', messages: source })
    await nextTick()
    expect(element.textContent).toContain('Hello ')
    expect(element.textContent).toContain('2 files')
    expect(element.querySelector('button').textContent).toBe('Open')
  })

  it('renders rich text from the extracted English fallback without interpreting user HTML', () => {
    const i18n = createI18n({ locale: 'fr-FR', messages: {}, english: english.messages })
    const name = '<img src=x>'
    app = createApp(ToolApprovalDetails, { approval: { tool_display_name: name, arguments: '{}' } })
    element = document.createElement('div')
    app.use(createLingui({ i18n })).mount(element)
    expect(element.querySelector('span').textContent).toBe(name)
    expect(element.querySelector('img')).toBeNull()
    expect(element.textContent).toContain('The AI wants to run ' + name)
  })

  it('uses English plural rules for a missing Russian translation', () => {
    const i18n = createI18n({ locale: 'ru', messages: {}, english: source })
    expect(i18n._(id(files), { count: 21 })).toBe('21 files')
  })

  it('selects translations by context as well as plural form', () => {
    const views = '{count, plural, one {View} other {Views}}'
    const messages = compile('fr-FR', {
      [id(views)]: '{count, plural, one {Vue} other {Vues}}',
      [id(views, 'Article page views')]: '{count, plural, one {Consultation} other {Consultations}}',
    })
    const i18n = createI18n({ locale: 'fr-FR', messages, english: source })
    expect(i18n._(id(views), { count: 1 })).toBe('Vue')
    expect(i18n._(id(views), { count: 2 })).toBe('Vues')
    expect(i18n._(id(views, 'Article page views'), { count: 1 })).toBe('Consultation')
    expect(i18n._(id(views, 'Article page views'), { count: 2 })).toBe('Consultations')
  })

  it('uses the Persian singular for zero and one', () => {
    const messages = compile('fa-IR', { [id(files)]: '{count, plural, one {ONE} other {OTHER}}' })
    const i18n = createI18n({ locale: 'fa-IR', messages, english: source })
    expect([0, 1, 2].map(count => i18n._(id(files), { count: count }))).toEqual(['ONE', 'ONE', 'OTHER'])
  })

  it('translates direct source text using the real compiled French catalog', () => {
    const i18n = createI18n({ ...french, english: english.messages })
    expect(i18n._(id('Save'))).toBe('Sauvegarder')
    expect(i18n._(id('Must be between {min} and {max}'), { min: 2, max: 5 })).toContain('2')
    expect(i18n._(id('Must be between {min} and {max}'), { min: 2, max: 5 })).toContain('5')
  })

  it('translates English navigation descriptors including plurals and contexts', () => {
    // Supply a reviewed context fixture independently of the real PO's fuzzy flags.
    const messages = {
      ...french.messages,
      ...compile('fr-FR', {
        [id('{count, plural, one {Email} other {Emails}}', 'Communication channel')]:
          '{count, plural, one {E-mail} other {E-mails}}'
      })
    }
    const i18n = createI18n({ ...french, messages, english: english.messages })
    const overview = () => i18n._(reportsNavItems[0].titleMessage)
    expect(overview()).toBe("Vue d'ensemble")
    expect(i18n._(contactNavItems[0].titleMessage, { count: 1 })).toBe('Contact')
    expect(i18n._(contactNavItems[0].titleMessage, { count: 2 })).toBe('Contacts')
    const email = adminNavItems.flatMap(group => group.children || [])
      .find(item => item.titleMessage.id === id('{count, plural, one {Email} other {Emails}}', 'Communication channel'))
    expect(email).toBeDefined()
    expect(i18n._(email.titleMessage, { count: 1 })).toBe('E-mail')
    i18n.loadAndActivate(english)
    expect(overview()).toBe('Overview')
    expect(i18n._(email.titleMessage, { count: 1 })).toBe('Email')
  })
})
