<template>
  <div class="space-y-3">
    <p class="text-xs text-muted-foreground">
      <Trans>The AI wants to run <span class="font-medium text-foreground">{{ approval.tool_display_name }}</span>. Review the arguments before allowing it.</Trans>
    </p>
    <div class="space-y-1">
      <p class="text-xs font-medium text-foreground">{{ t({ message: 'Arguments' }) }}</p>
      <pre
        class="max-h-60 overflow-auto whitespace-pre-wrap rounded-md bg-muted p-3 text-xs text-foreground [overflow-wrap:anywhere]"
        >{{ formattedArguments }}</pre
      >
    </div>
  </div>
</template>

<script setup>
import { useLingui } from '@lingui/vue'
import { Trans } from '@lingui/vue/macro'

import { computed } from 'vue'

const { t } = useLingui()

const props = defineProps({
  approval: {
    type: Object,
    required: true
  }
})

const formattedArguments = computed(() => {
  try {
    return JSON.stringify(JSON.parse(props.approval.arguments), null, 2)
  } catch {
    return props.approval.arguments || ''
  }
})
</script>
