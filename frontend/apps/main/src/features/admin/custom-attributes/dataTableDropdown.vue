<template>
  <DropdownMenu>
    <DataTableActionTrigger />
    <DropdownMenuContent>
      <DropdownMenuItem @click="editCustomAttribute">
        <Pencil class="mr-2 h-4 w-4" />
        {{ t({ message: 'Edit' }) }}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        @click="() => (alertOpen = true)"
        class="text-destructive focus:text-destructive"
      >
        <Trash class="mr-2 h-4 w-4" />
        {{ t({ message: 'Delete' }) }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  <AlertDialog :open="alertOpen" @update:open="alertOpen = $event">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ t({ message: 'Are you absolutely sure?' }) }}</AlertDialogTitle>
        <AlertDialogDescription>{{
          t({ message: 'This action cannot be undone. This will permanently delete this custom attribute.' })
        }}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{{ t({ message: 'Cancel' }) }}</AlertDialogCancel>
        <AlertDialogAction variant="destructive" @click="handleDelete">
          {{ t({ message: 'Delete' }) }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup>
import { useLingui } from '@lingui/vue'
import DataTableActionTrigger from '@main/components/datatable/DataTableActionTrigger.vue'
import { ref } from 'vue'
import { Pencil, Trash } from 'lucide-vue-next'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from '@shared-ui/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@shared-ui/components/ui/alert-dialog'
import { useEmitter } from '@/composables/useEmitter'
import { handleHTTPError } from '@shared-ui/utils/http.js'
import { EMITTER_EVENTS } from '@/constants/emitterEvents.js'
import api from '@/api'

const { t } = useLingui()

const alertOpen = ref(false)
const emit = useEmitter()

const props = defineProps({
  customAttribute: {
    type: Object,
    required: true,
    default: () => ({
      id: ''
    })
  }
})

async function handleDelete() {
  try {
    await api.deleteCustomAttribute(props.customAttribute.id)
    alertOpen.value = false
    emitRefreshCustomAttributeList()
  } catch (error) {
    emit.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'destructive',
      description: handleHTTPError(error).message
    })
  }
}

const emitRefreshCustomAttributeList = () => {
  emit.emit(EMITTER_EVENTS.REFRESH_LIST, {
    model: 'custom-attributes'
  })
}

const editCustomAttribute = () => {
  emit.emit(EMITTER_EVENTS.EDIT_MODEL, {
    model: 'custom-attributes',
    data: props.customAttribute
  })
}
</script>
