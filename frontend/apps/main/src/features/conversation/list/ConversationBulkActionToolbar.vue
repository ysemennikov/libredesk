<template>
  <div
    role="toolbar"
    :aria-label="t({ message: 'Bulk actions toolbar' })"
    class="p-2 flex flex-wrap items-center gap-1 bg-muted/30"
  >
    <Checkbox
      :checked="conversationStore.allSelected"
      @update:checked="toggleSelectAll"
      :aria-label="t({ message: 'Select all conversations' })"
      class="ml-1 mr-1"
    />
    <span
      class="text-xs font-medium whitespace-nowrap tabular-nums inline-block min-w-20 mr-1"
      aria-live="polite"
    >
      {{ conversationStore.selectedCount === 0
        ? t({ message: 'No conversations selected' })
        : t(selectedMessage, { count: conversationStore.selectedCount }) }}
    </span>

    <!-- Assign Agent -->
    <SelectAgentCombobox
      v-if="canAssignAgent"
      include-none
      block-away-reassigning
      align="start"
      @select="(item) => onAssigneeSelect('user', item)"
    >
      <template #trigger>
        <Button
          variant="ghost"
          size="icon"
          :disabled="bulkLoading"
          :title="t({ message: 'Assign agent' })"
          :aria-label="t({ message: 'Assign agent' })"
        >
          <UserPlus class="w-4 h-4" />
        </Button>
      </template>
    </SelectAgentCombobox>

    <!-- Assign Team -->
    <SelectTeamCombobox
      v-if="canAssignTeam"
      include-none
      align="start"
      @select="(item) => onAssigneeSelect('team', item)"
    >
      <template #trigger>
        <Button
          variant="ghost"
          size="icon"
          :disabled="bulkLoading"
          :title="t({ message: 'Assign team' })"
          :aria-label="t({ message: 'Assign team' })"
        >
          <Users class="w-4 h-4" />
        </Button>
      </template>
    </SelectTeamCombobox>

    <!-- Add Tag -->
    <SelectTagCombobox
      v-if="canUpdateTags"
      align="start"
      @select="onTagSelect"
    >
      <template #trigger>
        <Button
          variant="ghost"
          size="icon"
          :disabled="bulkLoading"
          :title="t({ message: 'Add tags' })"
          :aria-label="t({ message: 'Add tags' })"
        >
          <Tag class="w-4 h-4" />
        </Button>
      </template>
    </SelectTagCombobox>

    <!-- Set Status -->
    <DropdownMenu v-if="canUpdateStatus">
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          :disabled="bulkLoading"
          :title="t({ message: 'Set status' })"
          :aria-label="t({ message: 'Set status' })"
        >
          <CircleDot class="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem
          v-for="status in conversationStore.statusOptionsNoSnooze"
          :key="status.value"
          @click="bulkUpdateStatus(status.label)"
        >
          {{ status.label }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>

    <Loader2 v-if="bulkLoading" class="w-4 h-4 animate-spin text-muted-foreground ml-2" />

    <Button
      variant="ghost"
      size="icon"
      class="ml-auto"
      :aria-label="t({ message: 'Clear selection' })"
      @click="conversationStore.clearSelection()"
    >
      <X class="w-4 h-4" />
    </Button>
  </div>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/vue'
import { UserPlus, Users, Tag, CircleDot, Loader2, X } from 'lucide-vue-next'
import { Button } from '@shared-ui/components/ui/button'
import { Checkbox } from '@shared-ui/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@shared-ui/components/ui/dropdown-menu'
import SelectAgentCombobox from '@main/components/combobox/SelectAgentCombobox.vue'
import SelectTeamCombobox from '@main/components/combobox/SelectTeamCombobox.vue'
import SelectTagCombobox from '@main/components/combobox/SelectTagCombobox.vue'
import { useConversationStore } from '@/stores/conversation'
import { useBulkActionPermissions } from '@/composables/useBulkActionPermissions'
import { useBulkActions } from '@/composables/useBulkActions'

const selectedMessage = msg({ message: '{count, plural, one {1 selected} other {{count} selected}}' })

const conversationStore = useConversationStore()
const { t } = useLingui()
const { bulkLoading, bulkAssign, bulkAddTag, bulkUpdateStatus } = useBulkActions()

const { canAssignAgent, canAssignTeam, canUpdateStatus, canUpdateTags } = useBulkActionPermissions()

const toggleSelectAll = () => {
  if (conversationStore.allSelected) {
    conversationStore.clearSelection()
  } else {
    conversationStore.selectAll()
  }
}

const onAssigneeSelect = (assigneeType, item) => bulkAssign(assigneeType, item.value)

const onTagSelect = (item) => bulkAddTag(item.value)
</script>
