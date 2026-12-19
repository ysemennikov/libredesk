<template>
  <div class="flex flex-col box px-5 justify-center py-3">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-3">
        <router-link
          :to="{ name: 'edit-automation', params: { id: rule.id } }"
          class="text-base text-foreground font-medium hover:underline"
        >
          {{ rule.name }}
        </router-link>
        <Badge v-if="rule.enabled">{{ t({ message: 'Enabled' }) }}</Badge>
        <Badge v-else variant="secondary">{{ t({ message: 'Disabled' }) }}</Badge>
      </div>
      <DropdownMenu>
        <DataTableActionTrigger />
        <DropdownMenuContent>
          <DropdownMenuItem @click="navigateToEditRule(rule.id)">
            <Pencil class="mr-2 h-4 w-4" />
            <span>{{ t({ message: 'Edit' }) }}</span>
          </DropdownMenuItem>
          <DropdownMenuItem @click="$emit('toggle-rule', rule.id)" v-if="rule.enabled">
            <PowerOff class="mr-2 h-4 w-4" />
            <span>{{ t({ message: 'Disable' }) }}</span>
          </DropdownMenuItem>
          <DropdownMenuItem @click="$emit('toggle-rule', rule.id)" v-else>
            <Power class="mr-2 h-4 w-4" />
            <span>{{ t({ message: 'Enable' }) }}</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            class="text-destructive focus:text-destructive"
            @click="() => (alertOpen = true)"
          >
            <Trash class="mr-2 h-4 w-4" />
            <span>{{ t({ message: 'Delete' }) }}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <p class="text-sm-muted">{{ rule.description }}</p>
  </div>

  <AlertDialog :open="alertOpen" @update:open="alertOpen = $event">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ t({ message: 'Are you absolutely sure?' }) }}</AlertDialogTitle>
        <AlertDialogDescription>
          {{ t({ message: 'This action cannot be undone. This will permanently delete this automation rule.' }) }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{{ t({ message: 'Cancel' }) }}</AlertDialogCancel>
        <AlertDialogAction variant="destructive" @click="handleDelete">{{
          t({ message: 'Delete' })
        }}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup>
import { useLingui } from '@lingui/vue'
import DataTableActionTrigger from '@main/components/datatable/DataTableActionTrigger.vue'
import { ref } from 'vue'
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
import { Pencil, Power, PowerOff, Trash } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { Badge } from '@shared-ui/components/ui/badge'

const { t } = useLingui()

const router = useRouter()
const alertOpen = ref(false)
const emit = defineEmits(['delete-rule', 'toggle-rule'])

const props = defineProps({
  rule: {
    type: Object,
    required: true
  }
})

const navigateToEditRule = (id) => {
  router.push({ name: 'edit-automation', params: { id } })
}

const handleDelete = () => {
  emit('delete-rule', props.rule.id)
  alertOpen.value = false
}
</script>
