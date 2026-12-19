<script setup lang="ts">
import { defineMessage as msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/vue'
import { TriangleAlert } from 'lucide-vue-next'
import { Alert, AlertDescription, AlertTitle } from '@shared-ui/components/ui/alert'

const { t } = useLingui()
const errorTitle = msg({ message: '{count, plural, one {Error} other {Errors}}' })

defineProps({
  errorMessage: String,
  border: Boolean
})
</script>

<template>
  <Alert variant="destructive" v-if="errorMessage" :class="{ 'border-0': !border }">
    <TriangleAlert class="w-4 h-4" aria-hidden="true" />
    <AlertTitle>{{ t(errorTitle, { count: 1 }) }}</AlertTitle>
    <AlertDescription>
      {{ errorMessage }}
    </AlertDescription>
  </Alert>
</template>
