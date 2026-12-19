<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { computed } from 'vue'
import { useLingui } from '@lingui/vue'

const fileMessage = msg({ message: '{count, plural, one {# file} other {# files}}' })

const props = defineProps({ displayName: String, count: Number })
const i18n = useLingui()
const { t } = i18n
const greeting = computed(() => i18n._(msg({ message: 'Hello {name}' }), { name: props.displayName }))
</script>

<template>
  <p>{{ greeting }}</p>
  <p>{{ t(fileMessage, { count }) }}</p>
  <button>{{ t({ message: 'Open', context: 'button' }) }}</button>
</template>
