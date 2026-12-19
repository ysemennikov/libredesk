<template>
  <SwitchField
    :title="t({ message: 'CSAT Surveys' })"
    :description="t({ message: 'Send customer satisfaction surveys when a conversation is marked as resolved.' })"
    :checked="checked"
    @update:checked="$emit('update:checked', $event)"
  >
    <template #title-action>
      <Tooltip>
        <TooltipTrigger as-child>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            class="size-7 text-muted-foreground"
            :aria-label="t({ message: 'CSAT survey help' })"
          >
            <Lightbulb aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent class="space-y-2">
          <p>{{ t({ message: 'For better control on when to send surveys, disable this option and create an automation rule to send surveys.' }) }}</p>
          <p>{{ t({ message: 'CSAT surveys are only sent once per conversation.' }) }}</p>
        </TooltipContent>
      </Tooltip>
    </template>
  </SwitchField>
</template>

<script setup>
import { useLingui } from '@lingui/vue'
import { Button } from '@shared-ui/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared-ui/components/ui/tooltip'
import SwitchField from '@shared-ui/components/SwitchField.vue'
import { Lightbulb } from 'lucide-vue-next'

const { t } = useLingui()

defineProps({ checked: { type: Boolean, default: false } })
defineEmits(['update:checked'])
</script>
