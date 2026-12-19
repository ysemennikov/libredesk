import { defineMessage as msg } from '@lingui/core/macro'
import * as z from 'zod'

export const createFormSchema = (i18n) =>
  z.object({
    name: z
      .string({
        required_error: i18n._(msg({ message: 'Required' }))
      })
      .min(1, {
        message: i18n._(msg({ message: 'Required' }))
      }),
    url: z
      .string({
        required_error: i18n._(msg({ message: 'Required' }))
      })
      .url({
        message: i18n._(msg({ message: 'Invalid URL' }))
      }),
    events: z.array(z.string()).min(1, {
      message: i18n._(msg({ message: 'Required' }))
    }),
    secret: z.string().optional(),
    is_active: z.boolean().optional().default(true),
    headers: z.string().optional()
  })
