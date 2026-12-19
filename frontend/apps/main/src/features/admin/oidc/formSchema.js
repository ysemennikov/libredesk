import { defineMessage as msg } from '@lingui/core/macro'
import * as z from 'zod'

export const createFormSchema = (i18n) =>
  z.object({
    disabled: z.boolean().optional(),
    name: z
      .string({
        required_error: i18n._(msg({ message: 'Required' }))
      })
      .min(1, { message: i18n._(msg({ message: 'Required' })) }),
    provider: z.string().optional(),
    provider_url: z
      .string({
        required_error: i18n._(msg({ message: 'Required' }))
      })
      .url({
        message: i18n._(msg({ message: 'Invalid URL' }))
      }),
    logo_url: z
      .string()
      .url({ message: i18n._(msg({ message: 'Invalid URL' })) })
      .optional()
      .or(z.literal('')),
    client_id: z
      .string({
        required_error: i18n._(msg({ message: 'Required' }))
      })
      .min(1, { message: i18n._(msg({ message: 'Required' })) }),
    client_secret: z
      .string({
        required_error: i18n._(msg({ message: 'Required' }))
      })
      .min(1, { message: i18n._(msg({ message: 'Required' })) }),
    redirect_uri: z.string().readonly().optional(),
    enabled: z.boolean().default(true),
    verify_email: z.boolean().default(true)
  })
