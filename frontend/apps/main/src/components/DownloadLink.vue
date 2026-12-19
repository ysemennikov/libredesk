<template>
  <a
    :href="downloadUrl(url)"
    :title="t({ message: 'Download' })"
    :aria-label="t({ message: 'Download' })"
    class="inline-flex items-center justify-center p-1 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
    @click.stop
  >
    <Download :size="size" />
  </a>
</template>

<script setup>
import { Download } from 'lucide-vue-next'
import { useLingui } from '@lingui/vue'
import { downloadUrl } from '@shared-ui/utils/file'

defineProps({
  url: { type: String, required: true },
  size: { type: Number, default: 16 }
})

const { t } = useLingui()
</script>
