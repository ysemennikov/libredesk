import { defineMessage as msg } from '@lingui/core/macro'


import { watch, nextTick } from 'vue'
import { useLingui } from '@lingui/vue'
import { useWidgetStore } from '@widget/store/widget.js'
import { useChatStore } from '@widget/store/chat.js'
import { useUserStore } from '@widget/store/user.js'
import { getTextFromHTML } from '@shared-ui/utils/string.js'

const parentOrigin = () => new URLSearchParams(window.location.search).get('parent_origin')

export function useReplyPreviews() {
  const widget = useWidgetStore()
  const chat = useChatStore()
  const user = useUserStore()
  const i18n = useLingui()
  const { locale } = i18n
  watch(
    () => [chat.getConversations, user.userID, widget.isDark, widget.isOpen, locale.value],
    async () => {
      await nextTick()
      const element = document.querySelector('.libredesk-widget-app')
      if (!element) return
      const style = getComputedStyle(element)
      const previews = chat.getConversations
        .filter((conversation) => conversation.unread_message_count > 0)
        .flatMap((conversation) =>
          (conversation.unread_messages?.length
            ? conversation.unread_messages
            : [conversation.last_message]
          ).map((message) => ({ conversation, message }))
        )
        .filter(({ message }) => ['agent', 'ai_assistant'].includes(message?.author?.type))
        .sort((a, b) => new Date(b.message.created_at) - new Date(a.message.created_at))
        .slice(0, 3)
        .map(({ conversation, message }) => {
          const author = message.author || {}
          return {
            conversation: conversation.uuid,
            key: message.uuid || `${conversation.uuid}:${message.created_at}`,
            name:
              [author.first_name, author.last_name].filter(Boolean).join(' ') ||
              widget.config.brand_name,
            avatar: author.avatar_url || '',
            text:
              getTextFromHTML(message.text_content || message.content || '').slice(0, 240) ||
              i18n._(msg({ message: '{count, plural, one {Attachment} other {Attachments}}' }), { count: 1 }),
            image:
              message.attachments?.find((attachment) =>
                attachment.content_type?.startsWith('image/')
              )?.thumbnail_url || ''
          }
        })
      const target = parentOrigin()
      if (!target || target === 'null') return
      window.parent.postMessage(
        {
          type: 'REPLY_PREVIEWS',
          identity: String(user.userID || 'visitor'),
          previews,
          labels: {
            openChat: i18n._(msg({ message: 'Open chat' })),
            closeChat: i18n._(msg({ message: 'Close chat' })),
            dismiss: i18n._(msg({ message: 'Dismiss' })),
            dismissAll: i18n._(msg({ message: 'Dismiss all previews' })),
            open: i18n._(msg({ message: 'Open conversation' }))
          },
          theme: {
            background: style.backgroundColor,
            foreground: style.color,
            muted: `hsl(${style.getPropertyValue('--muted-foreground')})`,
            border: `hsl(${style.getPropertyValue('--border')})`
          }
        },
        target
      )
    },
    { deep: true, immediate: true }
  )
}
