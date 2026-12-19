<template>
  <div class="flex items-center gap-3">
    <div class="h-px flex-1 bg-border"></div>
    <span class="text-xs text-muted-foreground">{{ label }}</span>
    <div class="h-px flex-1 bg-border"></div>
  </div>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { computed } from 'vue'
import { useLingui } from '@lingui/vue'
import { isToday, isYesterday, format } from 'date-fns'

const props = defineProps({
  date: {
    type: [String, Date],
    required: true
  }
})

const i18n = useLingui()

const label = computed(() => {
  const date = new Date(props.date)
  if (isToday(date)) return i18n._(msg({ message: 'Today' }))
  if (isYesterday(date)) return i18n._(msg({ message: 'Yesterday' }))
  return format(date, 'd MMM yyyy')
})
</script>
