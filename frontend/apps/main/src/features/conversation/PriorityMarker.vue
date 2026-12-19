<template>
  <Tooltip v-if="priorityName" :disabled="!tooltip">
    <TooltipTrigger asChild>
      <PriorityIcon
        :level="marker.level"
        :size="size"
        class="flex-shrink-0"
        :class="marker.class"
        role="img"
        :aria-label="priorityLabel"
      />
    </TooltipTrigger>
    <TooltipContent>{{ priorityName }}</TooltipContent>
  </Tooltip>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { computed } from 'vue'
import PriorityIcon from '@shared-ui/components/icons/PriorityIcon.vue'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared-ui/components/ui/tooltip'
import { useLingui } from '@lingui/vue'

const PRIORITY_MARKERS = {
  low: { level: 1, class: 'text-muted-foreground' },
  medium: { level: 2, class: 'text-warning-600' },
  high: { level: 3, class: 'text-destructive' }
}
const UNKNOWN_MARKER = { level: 0, class: 'text-muted-foreground' }

const props = defineProps({
  priority: {
    type: String,
    default: ''
  },
  tooltip: {
    type: Boolean,
    default: true
  },
  size: {
    type: Number,
    default: 13
  }
})

const i18n = useLingui()

const priorityName = computed(() => (props.priority || '').trim())

const marker = computed(() => PRIORITY_MARKERS[priorityName.value.toLowerCase()] || UNKNOWN_MARKER)

const priorityLabel = computed(() => `${i18n._(msg({ message: '{count, plural, one {Priority} other {Priorities}}' }), { count: 1 })}: ${priorityName.value}`)
</script>
