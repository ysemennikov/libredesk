import { defineMessage as msg } from '@lingui/core/macro'
import * as z from 'zod'
export const createFormSchema = (i18n) => z.object({
  name: z
    .string({
      required_error: i18n._(msg({ message: 'Required' })),
    })
    .min(1, {
      message: i18n._(msg({ message: 'Must be between {min} and {max} characters' }), {
        min: 1,
        max: 25,
      })
    })
    .max(25, {
      message: i18n._(msg({ message: 'Must be between {min} and {max} characters' }), {
        min: 1,
        max: 25,
      })
    }),
  category: z.enum(['open', 'waiting', 'resolved'], {
    required_error: i18n._(msg({ message: 'Required' })),
  })
})
