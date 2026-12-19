import { defineMessage as msg } from '@lingui/core/macro'
import * as z from 'zod';

export const createFormSchema = (i18n) => z
  .object({
    name: z.string({
      required_error: i18n._(msg({ message: 'Required' })),
    }),
    body: z.string({
      required_error: i18n._(msg({ message: 'Required' })),
    }),
    type: z.string().optional(),
    subject: z.string().optional(),
    is_default: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.type !== 'email_outgoing' && data.name !== 'CSAT request' && !data.subject) {
      ctx.addIssue({
        path: ['subject'],
        message: i18n._(msg({ message: 'Required' })),
        code: z.ZodIssueCode.custom,
      });
    }
  });
