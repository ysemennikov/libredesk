<template>
  <div class="mb-5">
    <CustomBreadcrumb :links="breadcrumbLinks" />
  </div>
  <LoadingOverlay :loading="isLoading">
    <TemplateForm
      :initial-values="template"
      :submitForm="submitForm"
      :isLoading="formLoading"
    />
  </LoadingOverlay>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { onMounted, ref } from 'vue'
import api from '../../../api'
import TemplateForm from '@/features/admin/templates/TemplateForm.vue'
import { useRouter, useRoute } from 'vue-router'
import { CustomBreadcrumb } from '@shared-ui/components/ui/breadcrumb'
import LoadingOverlay from '@/components/layout/LoadingOverlay.vue'
import { handleHTTPError } from '@shared-ui/utils/http.js'
import { EMITTER_EVENTS } from '../../../constants/emitterEvents.js'
import { useLingui } from '@lingui/vue'
import { useEmitter } from '../../../composables/useEmitter'

const template = ref({})
const i18n = useLingui()
const isLoading = ref(false)
const formLoading = ref(false)
const emitter = useEmitter()
const router = useRouter()
const route = useRoute()

const props = defineProps({
  id: {
    type: String,
    required: false,
    default: null
  }
})

const submitForm = async (values) => {
  try {
    formLoading.value = true
    let toastDescription = ''
    if (props.id) {
      await api.updateTemplate(props.id, values)
      toastDescription = i18n._(msg({ message: 'Changes saved' }))
    } else {
      await api.createTemplate(values)
      toastDescription = i18n._(msg({ message: 'Changes saved' }))
      router.push({ name: 'template-list' })
      emitter.emit(EMITTER_EVENTS.REFRESH_LIST, {
        model: 'templates'
      })
    }
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      description: toastDescription
    })
  } catch (error) {
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'destructive',
      description: handleHTTPError(error).message
    })
  } finally {
    formLoading.value = false
  }
}

const breadCrumLabel = () => {
  return props.id ? i18n._(msg({ message: 'Edit' })) : i18n._(msg({ message: 'New', context: 'New message template' }))
}

const breadcrumbLinks = [
  { path: 'template-list', label: i18n._(msg({ message: '{count, plural, one {Template} other {Templates}}' }), { count: 1 }) },
  { path: '', label: breadCrumLabel() }
]

onMounted(async () => {
  if (props.id) {
    try {
      isLoading.value = true
      const resp = await api.getTemplate(props.id)
      template.value = resp.data.data
    } catch (error) {
      emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
        variant: 'destructive',
        description: handleHTTPError(error).message
      })
    } finally {
      isLoading.value = false
    }
  } else {
    template.value = {
      type: route.query.type
    }
  }
})
</script>
