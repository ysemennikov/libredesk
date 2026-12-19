import { defineMessage as msg } from '@lingui/core/macro'
import * as z from 'zod'
import { isGoDuration, validateEmail, isValidTemplate } from '@shared-ui/utils/string'
import { AUTH_TYPE_PASSWORD, AUTH_TYPE_OAUTH2, AUTH_TYPE_OAUTH2_APP } from '@main/constants/auth.js'
import { extractEmailAddress } from '@main/utils/email-sender'

export const FROM_NAME_TEMPLATE_VARS = ['.Agent.FirstName', '.Agent.LastName', '.Agent.FullName', '.Inbox.Name']
// Multi-tenant authorities cannot issue app-only tokens for a specific organisation.
const SHARED_TENANTS = ['common', 'organizations', 'consumers']

const createImapSchema = (i18n, authType) => z.object({
  host: z.string().min(1, i18n._(msg({ message: 'Required' }))),
  port: z.number().min(1).max(65535),
  mailbox: z.string().min(1, i18n._(msg({ message: 'Required' }))),
  username: z.string().min(1, i18n._(msg({ message: 'Required' }))),
  password: authType === AUTH_TYPE_PASSWORD ? z.string().min(1, i18n._(msg({ message: 'Required' }))) : z.string().optional(),
  tls_type: z.enum(['none', 'starttls', 'tls']),
  tls_skip_verify: z.boolean().optional(),
  scan_inbox_since: z.string().min(1, i18n._(msg({ message: 'Required' }))).refine(isGoDuration, {
    message: i18n._(msg({ message: 'Invalid duration format. Please use a valid format (e.g. 30m, 1h, 48h).' }))
  }),
  read_interval: z.string().min(1, i18n._(msg({ message: 'Required' }))).refine(isGoDuration, {
    message: i18n._(msg({ message: 'Invalid duration format. Please use a valid format (e.g. 30m, 1h, 48h).' }))
  })
})

// imap is validated only while IMAP is on; a send-only inbox is saved with none.
export const createFormSchema = (i18n) => z.object({
  name: z.string().min(1, i18n._(msg({ message: 'Required' }))),
  from: z.string().min(1, i18n._(msg({ message: 'Required' }))),
  aliases: z.array(z.object({
    email: z.string().refine(validateEmail, { message: i18n._(msg({ message: 'Invalid email address' })) }),
    verification_status: z.string().optional()
  })).optional().default([]),
  from_name_template: z
    .string()
    .optional()
    .default('')
    .refine((val) => isValidTemplate(val, FROM_NAME_TEMPLATE_VARS), {
      message: i18n._(msg({ message: 'Invalid template. Use only the supported variables and balanced braces.' }))
    }),
  reply_to: z
    .string()
    .optional()
    .refine((v) => !v || validateEmail(v), {
      message: i18n._(msg({ message: 'Invalid email address' }))
    }),
  original_sender_headers: z.array(
    z.string().trim().regex(/^[A-Za-z0-9-]+$/, i18n._(msg({ message: 'Enter a valid header name, such as Reply-To or X-Original-Sender.' })))
  ).default([]),
  enabled: z.boolean().optional(),
  csat_enabled: z.boolean().optional(),
  prompt_tags_on_reply: z.boolean().optional(),
  enable_plus_addressing: z.boolean().optional(),
  allow_auto_generated: z.boolean().optional(),
  cc_on_automated_replies: z.boolean().optional(),
  auth_type: z.enum([AUTH_TYPE_PASSWORD, AUTH_TYPE_OAUTH2, AUTH_TYPE_OAUTH2_APP]),
  oauth: z.object({
    access_token: z.string().optional(),
    client_id: z.string().optional(),
    client_secret: z.string().optional(),
    expires_at: z.string().optional(),
    provider: z.string().optional(),
    refresh_token: z.string().optional(),
    tenant_id: z.string().optional()
  }).optional(),
  imap_enabled: z.boolean().optional().default(true),
  imap: z.any().optional(),
  smtp: z.object({
    host: z.string().min(1, i18n._(msg({ message: 'Required' }))),
    port: z.number().min(1).max(65535),
    username: z.string().default(''),
    password: z.string().default(''),
    max_conns: z.number().min(1),
    max_msg_retries: z.number().min(0).max(100),
    idle_timeout: z.string().min(1, i18n._(msg({ message: 'Required' }))).refine(isGoDuration, {
      message: i18n._(msg({ message: 'Invalid duration format. Please use a valid format (e.g. 30m, 1h, 48h).' }))
    }),
    pool_wait_timeout: z.string().min(1, i18n._(msg({ message: 'Required' }))).refine(isGoDuration, {
      message: i18n._(msg({ message: 'Invalid duration format. Please use a valid format (e.g. 30m, 1h, 48h).' }))
    }),
    tls_type: z.enum(['none', 'starttls', 'tls']),
    tls_skip_verify: z.boolean().optional(),
    hello_hostname: z.string().optional(),
    auth_protocol: z.enum(['login', 'cram', 'plain', 'none'])
  })
}).superRefine((values, ctx) => {
  const required = (path) => ctx.addIssue({ code: 'custom', path, message: i18n._(msg({ message: 'Required' })) })
  if (values.auth_type === AUTH_TYPE_PASSWORD) {
    if (values.smtp.auth_protocol !== 'none') {
      for (const field of ['username', 'password']) {
        if (!values.smtp[field]) required(['smtp', field])
      }
    }
  } else if (values.auth_type === AUTH_TYPE_OAUTH2_APP) {
    if (!values.smtp.username) required(['smtp', 'username'])
    for (const field of ['tenant_id', 'client_id', 'client_secret']) {
      if (!values.oauth?.[field]?.trim()) required(['oauth', field])
    }
    if (SHARED_TENANTS.includes(values.oauth?.tenant_id?.trim().toLowerCase())) {
      ctx.addIssue({ code: 'custom', path: ['oauth', 'tenant_id'], message: i18n._(msg({ message: 'App-only authentication needs your directory (tenant) ID or verified domain, not common, organizations, or consumers.' })) })
    }
  }

  const primary = extractEmailAddress(values.from).toLowerCase()
  const seen = new Set([primary])
  for (const [index, value] of (values.aliases || []).entries()) {
    const alias = value.email.trim().toLowerCase()
    if (seen.has(alias)) {
      ctx.addIssue({ code: 'custom', path: ['aliases', index, 'email'], message: i18n._(msg({ message: 'Already exists' })) })
    }
    seen.add(alias)
  }
  if (values.imap_enabled !== false) {
    const result = createImapSchema(i18n, values.auth_type).safeParse(values.imap)
    if (!result.success) {
      for (const issue of result.error.issues) {
        ctx.addIssue({ ...issue, path: ['imap', ...issue.path] })
      }
    }
  }
})
