<template>
  <LineChart
    :data="data"
    index="date"
    :categories="[t({ message: 'New conversations' }), t({ message: 'Resolved conversations' })]"
    :x-formatter="xFormatter"
    :y-formatter="yFormatter"
  />
</template>

<script setup>
import { LineChart } from '@shared-ui/components/ui/chart-line'
import { useLingui } from '@lingui/vue'
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
})
const { t } = useLingui()

const xFormatter = (tick) => {
  return props.data[tick]?.date ?? ''
}

const yFormatter = (tick) => {
  return Number.isInteger(tick) ? tick : ''
}
</script>
