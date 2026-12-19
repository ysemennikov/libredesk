import { defineMessage as msg } from '@lingui/core/macro'
import * as z from 'zod'

export const createFormSchema = (i18n) => z.object({
  name: z
    .string({
      required_error: i18n._(msg({ message: 'Required' })),
    })
    .min(3, {
      message: i18n._(msg({ message: 'Tag name should be at least 3 characters' })),
    })
})
