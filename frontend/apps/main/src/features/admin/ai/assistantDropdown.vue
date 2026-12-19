<template>
  <DropdownMenu>
    <DataTableActionTrigger />
    <DropdownMenuContent>
      <DropdownMenuItem @click="editAssistant">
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
        <AlertDialogDescription>
          {{ t({ message: 'This will permanently delete the assistant.' }) }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{{ t({ message: 'Cancel' }) }}</AlertDialogCancel>
        <AlertDialogAction variant="destructive" @click="deleteAssistant">{{
          t({ message: 'Delete' })
        }}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup>
import DataTableActionTrigger from '@main/components/datatable/DataTableActionTrigger.vue'
import { ref } from 'vue'
import { Pencil, Trash } from 'lucide-vue-next'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from '@shared-ui/components/ui/dropdown-menu/index.js'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@shared-ui/components/ui/alert-dialog/index.js'
import { useEmitter } from '@/composables/useEmitter.js'
import { EMITTER_EVENTS } from '@/constants/emitterEvents.js'
import { handleHTTPError } from '@shared-ui/utils/http.js'
import { useAIAssistantStore } from '@/stores/aiAssistant'
import { useLingui } from '@lingui/vue'
import api from '@/api'

const { t } = useLingui()

const alertOpen = ref(false)
const emitter = useEmitter()
const aiAssistantStore = useAIAssistantStore()

const props = defineProps({
  assistant: { type: Object, required: true }
})

const editAssistant = () => {
  emitter.emit(EMITTER_EVENTS.EDIT_MODEL, { model: 'ai_assistants', data: props.assistant })
}

const deleteAssistant = async () => {
  try {
    await api.deleteAIAssistant(props.assistant.id)
    aiAssistantStore.invalidate()
    alertOpen.value = false
    emitter.emit(EMITTER_EVENTS.REFRESH_LIST, { model: 'ai_assistants' })
  } catch (error) {
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'destructive',
      description: handleHTTPError(error).message
    })
  }
}
</script>
