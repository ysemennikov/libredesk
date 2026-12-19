<template>
  <DropdownMenuTrigger as-child>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      class="size-8 max-md:size-11"
      :aria-label="t({ message: 'More actions' })"
    >
      <MoreVertical class="size-4" aria-hidden="true" />
    </Button>
  </DropdownMenuTrigger>
</template>

<script setup>
import { useLingui } from '@lingui/vue'
import { Button } from '@shared-ui/components/ui/button'
import { DropdownMenuTrigger } from '@shared-ui/components/ui/dropdown-menu'
import { MoreVertical } from 'lucide-vue-next'

const { t } = useLingui()

</script>
