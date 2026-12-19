import { defineMessage as msg } from '@lingui/core/macro'


import { h } from 'vue'
import TableDate from '@main/components/table/TableDate.vue'
import { Badge } from '@shared-ui/components/ui/badge/index.js'
import dropdown from './toolDropdown.vue'

export const createToolColumns = (i18n, { onEdit } = {}) => [
  {
    accessorKey: 'display_name',
    header: () => h('div', null, i18n._(msg({ message: '{count, plural, one {Name} other {Names}}' }), { count: 1 })),
    cell: ({ row }) =>
      h(
        'div',
        null,
        onEdit
          ? h(
              'span',
              {
                class: 'text-foreground font-medium hover:underline cursor-pointer',
                onClick: () => onEdit(row.original)
              },
              row.getValue('display_name')
            )
          : row.getValue('display_name')
      )
  },
  {
    accessorKey: 'name',
    header: () => h('div', null, i18n._(msg({ message: '{count, plural, one {Key} other {Keys}}' }), { count: 1 })),
    cell: ({ row }) => h('div', null, row.getValue('name'))
  },
  {
    accessorKey: 'url',
    header: () => h('div', null, i18n._(msg({ message: '{count, plural, one {URL} other {URLs}}' }), { count: 1 })),
    cell: ({ row }) =>
      h('div', { class: 'text-muted-foreground' }, row.getValue('url'))
  },
  {
    accessorKey: 'enabled',
    meta: { compact: true },
    enableGlobalFilter: false,
    header: () => h('div', null, i18n._(msg({ message: '{count, plural, one {Status} other {Statuses}}' }), { count: 1 })),
    cell: ({ row }) =>
      h(
        'div',
        null,
        h(Badge, { variant: row.getValue('enabled') ? 'success' : 'secondary' }, () =>
          row.getValue('enabled') ? i18n._(msg({ message: 'Enabled' })) : i18n._(msg({ message: 'Disabled' }))
        )
      )
  },
  {
    accessorKey: 'updated_at',
    meta: { compact: true },
    enableGlobalFilter: false,
    header: () => h('div', null, i18n._(msg({ message: 'Updated at' }))),
    cell: ({ row }) =>
      h(TableDate, { value: row.getValue('updated_at') })
  },
  {
    id: 'actions',
    enableHiding: false,
    enableSorting: false,
    cell: ({ row }) => h('div', { class: 'relative' }, h(dropdown, { tool: row.original }))
  }
]
