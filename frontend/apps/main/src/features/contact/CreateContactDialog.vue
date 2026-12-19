<template>
  <Dialog :open="open" @update:open="$emit('update:open', $event)">
    <DialogContent class="sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle>{{ t({ message: 'New contact' }) }}</DialogTitle>
      </DialogHeader>
      <ContactForm
        :formLoading="loading"
        :onSubmit="onSubmit"
        :submitLabel="t({ message: 'Create' })"
      />
    </DialogContent>
  </Dialog>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { ref, watch } from 'vue'
import { useLingui } from '@lingui/vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@shared-ui/components/ui/dialog'
import ContactForm from './ContactForm.vue'
import { createFormSchema } from './formSchema.js'
import api from '@main/api'
import { useEmitter } from '@main/composables/useEmitter'
import { EMITTER_EVENTS } from '@main/constants/emitterEvents'
import { handleHTTPError } from '@shared-ui/utils/http.js'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:open', 'created'])

const i18n = useLingui()
const { t } = i18n
const emitter = useEmitter()
const loading = ref(false)

const form = useForm({
  validationSchema: toTypedSchema(createFormSchema(i18n))
})

watch(
  () => props.open,
  (val) => {
    if (!val) form.resetForm()
  }
)

const onSubmit = form.handleSubmit(async (values) => {
  loading.value = true
  try {
    const { data } = await api.createContact(values)
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, { description: i18n._(msg({ message: 'Changes saved' })) })
    emit('update:open', false)
    emit('created', data.data)
  } catch (err) {
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'destructive',
      description: handleHTTPError(err).message
    })
  } finally {
    loading.value = false
  }
})
</script>
