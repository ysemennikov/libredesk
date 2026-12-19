<template>
  <Button v-if="canStartNewConversation" type="button" @click="startNewConversation">
    {{ label }}
    <ArrowRight v-if="arrow" size="16" aria-hidden="true" />
  </Button>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { computed } from 'vue'
import { useLingui } from '@lingui/vue'
import { ArrowRight } from 'lucide-vue-next'
import { Button } from '@shared-ui/components/ui/button'
import { useStartConversation } from '@widget/composables/useStartConversation.js'

const props = defineProps({
  fallbackLabel: { type: String, default: '' },
  arrow: { type: Boolean, default: false }
})

const i18n = useLingui()
const { configuredLabel, canStartNewConversation, startNewConversation } = useStartConversation()
const label = computed(() => configuredLabel.value || props.fallbackLabel || i18n._(msg({ message: 'Start new conversation' })))
</script>
