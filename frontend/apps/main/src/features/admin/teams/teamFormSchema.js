import { defineMessage as msg } from '@lingui/core/macro'
import * as z from 'zod'

export const createTeamFormSchema = (i18n) => z.object({
  name: z
    .string({
      required_error: i18n._(msg({ message: 'Required' }))
    })
    .min(2, {
      message: i18n._(msg({ message: 'Required' }))
    }),
  emoji: z.string({ required_error: i18n._(msg({ message: 'Required' })) })
    .trim().min(1, { message: i18n._(msg({ message: 'Required' })) }),
  conversation_assignment_type: z.string({ required_error: i18n._(msg({ message: 'Required' })) }),
  max_auto_assigned_conversations: z.coerce.number().default(0),
  skip_offline_agents: z.boolean().default(false),
  timezone: z.string({ required_error: i18n._(msg({ message: 'Required' })) }),
  business_hours_id: z.number().optional().nullable(),
  sla_policy_id: z.number().optional().nullable(),
})
