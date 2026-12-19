import { defineMessage as msg } from '@lingui/core/macro'


import { computed } from 'vue'
import { useLingui } from '@lingui/vue'
import { CircleDot, Tag, TagIcon, UserPlus, Users, UsersRound, X } from 'lucide-vue-next'
import { useConversationStore } from '@main/stores/conversation'
import { useUsersStore } from '@main/stores/users'
import { useTeamStore } from '@main/stores/team'
import { useTagStore } from '@main/stores/tag'
import { useBulkActions } from '@main/composables/useBulkActions'
import { permissions as perms } from '@main/constants/permissions'
import { SECTIONS } from '../sections'

export function useBulkCommands() {
  const i18n = useLingui()
  const conversationStore = useConversationStore()
  const usersStore = useUsersStore()
  const teamStore = useTeamStore()
  const tagStore = useTagStore()
  const { bulkAssign, bulkAddTag, bulkUpdateStatus } = useBulkActions()

  const section = SECTIONS.BULK

  return computed(() => {
    if (conversationStore.selectedCount === 0) return []
    return [
      {
        id: 'bulk.status',
        label: i18n._(msg({ message: 'Set status' })),
        keywords: [i18n._(msg({ message: '{count, plural, one {Status} other {Statuses}}' }), { count: 1 })],
        section,
        icon: CircleDot,
        permission: perms.CONVERSATIONS_UPDATE_STATUS,
        group: true
      },
      ...conversationStore.statusOptionsNoSnooze.map((status) => ({
        id: `bulk.status.${status.value}`,
        label: status.label,
        parent: 'bulk.status',
        icon: CircleDot,
        run: () => bulkUpdateStatus(status.label)
      })),
      {
        id: 'bulk.assign-agent',
        label: i18n._(msg({ message: 'Assign agent' })),
        keywords: [i18n._(msg({ message: '{count, plural, one {Agent} other {Agents}}' }), { count: 1 })],
        section,
        icon: UserPlus,
        permission: perms.CONVERSATIONS_UPDATE_USER_ASSIGNEE,
        group: true,
        placeholder: i18n._(msg({ message: 'Search agents...' })),
        search: async (term) => [
          {
            id: 'bulk.assign-agent.none',
            label: i18n._(msg({ message: 'None', context: 'No assigned agent' })),
            parent: 'bulk.assign-agent',
            icon: X,
            run: () => bulkAssign('user', 'none')
          },
          ...(await usersStore.searchEnabledUsers(term)).map((agent) => ({
            id: `bulk.assign-agent.${agent.value}`,
            label: agent.label,
            parent: 'bulk.assign-agent',
            icon: UserPlus,
            run: () => bulkAssign('user', agent.value)
          }))
        ]
      },
      {
        id: 'bulk.assign-team',
        label: i18n._(msg({ message: 'Assign team' })),
        keywords: [i18n._(msg({ message: '{count, plural, one {Team} other {Teams}}' }), { count: 1 })],
        section,
        icon: Users,
        permission: perms.CONVERSATIONS_UPDATE_TEAM_ASSIGNEE,
        group: true,
        placeholder: i18n._(msg({ message: 'Search teams...' })),
        search: async (term) => [
          {
            id: 'bulk.assign-team.none',
            label: i18n._(msg({ message: 'None', context: 'No assigned team' })),
            parent: 'bulk.assign-team',
            icon: X,
            run: () => bulkAssign('team', 'none')
          },
          ...(await teamStore.searchTeams(term)).map((team) => ({
            id: `bulk.assign-team.${team.value}`,
            label: team.label,
            parent: 'bulk.assign-team',
            icon: UsersRound,
            run: () => bulkAssign('team', team.value)
          }))
        ]
      },
      {
        id: 'bulk.add-tag',
        label: i18n._(msg({ message: 'Add tags' })),
        keywords: [i18n._(msg({ message: '{count, plural, one {Tag} other {Tags}}' }), { count: 1 })],
        section,
        icon: Tag,
        permission: perms.CONVERSATIONS_UPDATE_TAGS,
        group: true,
        placeholder: i18n._(msg({ message: 'Search tags...' })),
        search: async (term) =>
          (await tagStore.searchTagNames(term)).map((tag) => ({
            id: `bulk.add-tag.${tag.value}`,
            label: tag.label,
            parent: 'bulk.add-tag',
            icon: TagIcon,
            run: () => bulkAddTag(tag.value)
          }))
      },
      {
        id: 'bulk.clear',
        label: i18n._(msg({ message: 'Clear selection' })),
        keywords: ['deselect'],
        section,
        icon: X,
        run: () => conversationStore.clearSelection()
      }
    ]
  })
}
