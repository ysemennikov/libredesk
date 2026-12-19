<template>
  <div v-if="isCsatMessage" class="mt-3 pt-3 border-t border-border">
    <!-- Submitted CSAT -->
    <div v-if="isSubmitted && hasResponse">
      <div class="text-xs text-muted-foreground mb-2">
        {{ t(feedbackMessage, { count: 1 }) }}
      </div>

      <div v-if="csatResponse.rating" class="flex items-center gap-2 mb-2">
        <span class="text-lg">{{ csatRatingEmoji(csatResponse.rating) }}</span>
        <span class="text-sm font-medium">{{ t(csatRatingMessage(csatResponse.rating)) }}</span>
        <span class="text-xs text-muted-foreground">{{ csatResponse.rating }}/5</span>
      </div>

      <p
        v-if="csatResponse.feedback"
        class="text-sm text-muted-foreground italic pl-3 border-l-2 border-muted"
      >
        {{ csatResponse.feedback }}
      </p>
    </div>

    <span v-else-if="!isSubmitted" class="text-xs text-muted-foreground italic">
      {{ t({ message: 'Awaiting Response' }) }}
    </span>
  </div>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { computed } from 'vue'
import { useLingui } from '@lingui/vue'
import { csatRatingEmoji, csatRatingMessage } from '@shared-ui/utils/csat.js'

const feedbackMessage = msg({ message: '{count, plural, one {Feedback} other {Feedbacks}}' })
const { t } = useLingui()

const props = defineProps({
  message: {
    type: Object,
    required: true
  }
})

const isCsatMessage = computed(() => props.message.meta?.is_csat === true)
const isSubmitted = computed(() => props.message.meta?.csat_submitted === true)

const csatResponse = computed(() => {
  if (!isSubmitted.value) return null
  return {
    rating: props.message.meta.submitted_rating || null,
    feedback: props.message.meta.submitted_feedback || null
  }
})

const hasResponse = computed(() =>
  csatResponse.value && (csatResponse.value.rating || csatResponse.value.feedback)
)
</script>
