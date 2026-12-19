import { defineMessage as msg } from '@lingui/core/macro'


import { h } from 'vue'
import { RouterLink } from 'vue-router'
import dropdown from './dataTableDropdown.vue'
import TableDate from '@main/components/table/TableDate.vue'
import { Badge } from '@shared-ui/components/ui/badge'

export const createColumns = (i18n) => [
  {
    accessorKey: 'name',
    header: function () {
      return h('div', null, i18n._(msg({ message: '{count, plural, one {Name} other {Names}}' }), { count: 1 }))
    },
    cell: function ({ row }) {
      return h('div', null,
        h(RouterLink,
          {
            to: { name: 'edit-webhook', params: { id: row.original.id } },
            class: 'text-foreground font-medium hover:underline'
          },
          () => row.getValue('name')
        )
      )
    }
  },
  {
    accessorKey: 'url',
    header: function () {
      return h('div', null, i18n._(msg({ message: '{count, plural, one {URL} other {URLs}}' }), { count: 1 }))
    },
    cell: function ({ row }) {
      const url = row.getValue('url')
      return h('div', { class: 'font-mono text-xs' }, url)
    }
  },
  {
    accessorKey: 'events',
    meta: { compact: true },
    enableGlobalFilter: false,
    header: function () {
      return h('div', null, i18n._(msg({ message: '{count, plural, one {Event} other {Events}}' }), { count: 2 }))
    },
    cell: function ({ row }) {
      const events = row.getValue('events')
      return h('div', null, [
        h(
          Badge,
          { variant: 'secondary', class: 'text-xs' },
          () => `${events.length} ${i18n._(msg({ message: '{count, plural, one {Event} other {Events}}' }), { count: 2 })}`
        )
      ])
    },
    sortingFn: (rowA, rowB) => {
      const a = rowA.original.events?.length || 0
      const b = rowB.original.events?.length || 0
      return a - b
    }
  },
  {
    accessorKey: 'is_active',
    meta: { compact: true },
    enableGlobalFilter: false,
    header: () => h('div', null, i18n._(msg({ message: '{count, plural, one {Status} other {Statuses}}' }), { count: 1 })),
    cell: ({ row }) => {
      const isActive = row.getValue('is_active')
      return h('div', null, [
        h(
          Badge,
          {
            variant: isActive ? 'success' : 'secondary',
            class: 'text-xs'
          },
          () => isActive ? i18n._(msg({ message: 'Active' })) : i18n._(msg({ message: '{count, plural, one {Inactive} other {Inactives}}' }), { count: 1 })
        )
      ])
    }
  },
  {
    accessorKey: 'created_at',
    meta: { compact: true },
    enableGlobalFilter: false,
    header: function () {
      return h('div', null, i18n._(msg({ message: 'Created at' })))
    },
    cell: function ({ row }) {
      return h(TableDate, { value: row.getValue('created_at') })
    }
  },
  {
    id: 'actions',
    enableHiding: false,
    enableSorting: false,
    cell: ({ row }) => {
      const webhook = row.original
      return h(
        'div',
        { class: 'relative' },
        h(dropdown, {
          webhook
        })
      )
    }
  }
]
