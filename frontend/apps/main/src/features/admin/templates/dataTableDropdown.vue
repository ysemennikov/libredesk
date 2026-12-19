<template>
  <DropdownMenu>
    <DataTableActionTrigger />
    <DropdownMenuContent>
      <DropdownMenuItem @click="editTemplate(props.template.id)">
        <Pencil class="mr-2 h-4 w-4" />
        {{ t({ message: 'Edit' }) }}
      </DropdownMenuItem>
      <template v-if="props.template.type !== 'email_notification'">
        <DropdownMenuSeparator />
        <DropdownMenuItem
          @click="() => (alertOpen = true)"
          class="text-destructive focus:text-destructive"
        >
          <Trash class="mr-2 h-4 w-4" />
          {{ t({ message: 'Delete' }) }}
        </DropdownMenuItem>
      </template>
    </DropdownMenuContent>
  </DropdownMenu>

  <AlertDialog :open="alertOpen" @update:open="alertOpen = $event">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ t({ message: 'Are you absolutely sure?' }) }}</AlertDialogTitle>
        <AlertDialogDescription>
          {{ t({ message: 'This action cannot be undone. This will permanently delete this template.' }) }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>
          {{ t({ message: 'Cancel' }) }}
        </AlertDialogCancel>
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
import { useRouter } from 'vue-router'
import { useEmitter } from '@/composables/useEmitter'
import { EMITTER_EVENTS } from '@/constants/emitterEvents.js'
import { handleHTTPError } from '@shared-ui/utils/http.js'
import api from '@/api'

const { t } = useLingui()

const router = useRouter()
const emitter = useEmitter()
const alertOpen = ref(false)

const props = defineProps({
  template: {
    type: Object,
    required: true,
    default: () => ({
      id: ''
    })
  }
})

const editTemplate = (id) => {
  router.push({ path: `/admin/templates/${id}/edit` })
}

const handleDelete = async () => {
  try {
    await api.deleteTemplate(props.template.id)
    alertOpen.value = false
    emitter.emit(EMITTER_EVENTS.REFRESH_LIST, {
      model: 'templates'
    })
  } catch (error) {
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'destructive',
      description: handleHTTPError(error).message
    })
  }
}
</script>
