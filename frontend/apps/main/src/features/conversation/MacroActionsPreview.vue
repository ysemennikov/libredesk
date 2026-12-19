<template>
  <div class="flex flex-wrap">
    <div class="flex flex-wrap gap-2">
      <div
        v-for="action in actions"
        :key="action.type"
        class="flex items-center border bg-background rounded-md transition-colors duration-150 hover:bg-accent/50 group gap-2"
      >
        <div class="flex items-center space-x-2 px-2">
          <component
            :is="getIcon(action.type)"
            size="16"
            class="text-muted-foreground"
          />
          <Tooltip>
            <TooltipTrigger as-child>
              <div
                class="max-w-[12rem] overflow-hidden text-ellipsis whitespace-nowrap text-sm font-medium text-foreground">
                {{ getDisplayValue(action) }}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p class="text-sm">{{ getTooltip(action) }}</p>
            </TooltipContent>
          </Tooltip>
        </div>
        <button
          type="button"
          @click.prevent="onRemove(action)"
          class="p-2 text-muted-foreground hover:text-destructive focus:outline-none rounded-md transition-colors duration-150"
          title="Remove action"
        >
          <X size="14" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { X, Users, User, MessageSquare, Tags, Flag } from 'lucide-vue-next'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared-ui/components/ui/tooltip'
import { useLingui } from '@lingui/vue'

defineProps({
  actions: {
    type: Array,
    required: true
  },
  onRemove: {
    type: Function,
    required: true
  }
})

const i18n = useLingui()
const getIcon = (type) =>
  ({
    assign_team: Users,
    assign_user: User,
    set_status: MessageSquare,
    set_priority: Flag,
    add_tags: Tags,
    set_tags: Tags,
    remove_tags: Tags
  })[type]

const getDisplayValue = (action) => {
  if (action.display_value?.length) {
    return action.display_value.join(', ')
  }
  return action.value.join(', ')
}

const getTooltip = (action) => {
  const prefixes = {
    assign_team: i18n._(msg({ message: 'Assign team' })),
    assign_user: i18n._(msg({ message: 'Assign agent' })),
    set_status: i18n._(msg({ message: 'Set status' })),
    set_priority: i18n._(msg({ message: 'Set priority' })),
    add_tags: i18n._(msg({ message: 'Add tags' })),
    set_tags: i18n._(msg({ message: 'Set tags' })),
    remove_tags: i18n._(msg({ message: 'Remove tags' }))
  }
  const prefix = prefixes[action.type] || action.type
  return `${prefix}: ${getDisplayValue(action)}`
}
</script>
