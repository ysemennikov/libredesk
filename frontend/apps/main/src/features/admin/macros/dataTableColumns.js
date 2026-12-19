import { defineMessage as msg } from '@lingui/core/macro'


import { h } from 'vue'
import { RouterLink } from 'vue-router'
import dropdown from './dataTableDropdown.vue'
import TableDate from '@main/components/table/TableDate.vue'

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
            to: { name: 'edit-macro', params: { id: row.original.id } },
            class: 'text-foreground font-medium hover:underline'
          },
          () => row.getValue('name')
        )
      )
    }
  },
  {
    accessorKey: 'visibility',
    meta: { compact: true },
    header: function () {
      return h('div', null, i18n._(msg({ message: '{count, plural, one {Visibility} other {Visibilities}}' }), { count: 1 }))
    },
    cell: function ({ row }) {
      return h('div', null, row.getValue('visibility'))
    }
  },
  {
    accessorKey: 'usage_count',
    meta: { compact: true },
    enableGlobalFilter: false,
    header: function () {
      return h('div', null, i18n._(msg({ message: 'Usage' })))
    },
    cell: function ({ row }) {
      return h('div', null, row.getValue('usage_count'))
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
    accessorKey: 'updated_at',
    meta: { compact: true },
    enableGlobalFilter: false,
    header: function () {
      return h('div', null, i18n._(msg({ message: 'Updated at' })))
    },
    cell: function ({ row }) {
      return h(TableDate, { value: row.getValue('updated_at') })
    }
  },
  {
    id: 'actions',
    enableHiding: false,
    enableSorting: false,
    enableGlobalFilter: false,
    cell: ({ row }) => {
      const macro = row.original
      return h(
        'div',
        { class: 'relative' },
        h(dropdown, {
          macro
        })
      )
    }
  }
]
