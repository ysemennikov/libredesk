<template>
  <div class="mb-5">
    <CustomBreadcrumb :links="breadcrumbLinks" />
  </div>
  <MacroForm :submitForm="onSubmit" :isLoading="formLoading" />
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { ref } from 'vue'
import MacroForm from '@main/features/admin/macros/MacroForm.vue'
import { CustomBreadcrumb } from '@shared-ui/components/ui/breadcrumb'
import { handleHTTPError } from '@shared-ui/utils/http.js'
import { useRouter } from 'vue-router'
import { useEmitter } from '@main/composables/useEmitter'
import { EMITTER_EVENTS } from '@main/constants/emitterEvents.js'
import { useLingui } from '@lingui/vue'
import { useMacroStore } from '@main/stores/macro'
import api from '@main/api'

const router = useRouter()
const emit = useEmitter()
const i18n = useLingui()
const macroStore = useMacroStore()
const formLoading = ref(false)
const breadcrumbLinks = [
  { path: 'macro-list', label: i18n._(msg({ message: '{count, plural, one {Macro} other {Macros}}' }), { count: 2 }) },
  {
    path: '',
    label: i18n._(msg({ message: 'New macro' }))
  }
]

const onSubmit = (values) => {
  createMacro(values)
}

const createMacro = async (values) => {
  try {
    formLoading.value = true
    await api.createMacro(values)
    
    macroStore.clearCache()
    
    emit.emit(EMITTER_EVENTS.SHOW_TOAST, {
      description: i18n._(msg({ message: 'Changes saved' }))
    })
    router.push({ name: 'macro-list' })
  } catch (error) {
    emit.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'destructive',
      description: handleHTTPError(error).message
    })
  } finally {
    formLoading.value = false
  }
}
</script>
