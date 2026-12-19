import { defineMessage as msg } from '@lingui/core/macro'
import * as z from 'zod'

// An untouched editor serializes to '<p></p>', which passes a length check.
const hasArticleContent = (html) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim().length > 0 || /<(img|table|iframe|video|hr|blockquote|details)\b/i.test(html)

export const createArticleFormSchema = (i18n) =>
  z.object({
    title: z.string().trim().min(1, i18n._(msg({ message: 'Required' }))),
    content: z.string().refine(hasArticleContent, i18n._(msg({ message: 'Required' }))),
    status: z.enum(['draft', 'published']).default('draft'),
    collection_id: z.coerce.number().min(1, i18n._(msg({ message: 'Required' }))),
    sort_order: z.number().default(0),
    ai_enabled: z.boolean().default(false),
    locale: z.string().default('en'),
    author_id: z.string().optional(),
    excerpt: z.string().default(''),
    meta_title: z.string().default(''),
    meta_description: z.string().default(''),
    meta_image_url: z.string().default('')
  })
