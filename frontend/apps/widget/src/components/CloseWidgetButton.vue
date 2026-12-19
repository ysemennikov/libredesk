<template>
  <Button
    v-if="widgetStore.isMobileFullScreen"
    @click="closeWidget"
    variant="ghost"
    size="sm"
    :aria-label="t({ message: 'Close chat' })"
  >
    <X class="w-4 h-4" />
  </Button>
</template>

<script setup>
import { useLingui } from '@lingui/vue'
import { Button } from '@shared-ui/components/ui/button'
import { X } from 'lucide-vue-next'
import { useWidgetStore } from '@widget/store/widget.js'

const { t } = useLingui()

const widgetStore = useWidgetStore()
const closeWidget = () => widgetStore.closeWidget()
</script>
