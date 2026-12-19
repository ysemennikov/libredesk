<template>
  <div class="mb-5">
    <CustomBreadcrumb :links="breadcrumbLinks" />
  </div>
  <LoadingOverlay :loading="isLoading">
    <BusinessHoursForm
      :initial-values="businessHours"
      :submitForm="submitForm"
      :isNewForm="isNewForm"
      :isLoading="formLoading"
    />
  </LoadingOverlay>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { onMounted, ref, computed } from 'vue'
import api from '../../../api'
import BusinessHoursForm from '@/features/admin/business-hours/BusinessHoursForm.vue'
import { useRouter } from 'vue-router'
import LoadingOverlay from '@/components/layout/LoadingOverlay.vue'
import { CustomBreadcrumb } from '@shared-ui/components/ui/breadcrumb'
import { EMITTER_EVENTS } from '../../../constants/emitterEvents.js'
import { useEmitter } from '../../../composables/useEmitter'
import { handleHTTPError } from '@shared-ui/utils/http.js'
import { useLingui } from '@lingui/vue'

const i18n = useLingui()

const businessHours = ref({})
const emitter = useEmitter()
const isLoading = ref(false)
const formLoading = ref(false)
const router = useRouter()
const props = defineProps({
  id: {
    type: String,
    required: false
  }
})

const submitForm = async (values) => {
  try {
    formLoading.value = true
    if (props.id) {
      await api.updateBusinessHours(props.id, values)
      emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
        description: i18n._(msg({ message: 'Changes saved' }))
      })
    } else {
      await api.createBusinessHours(values)
      emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
        description: i18n._(msg({ message: 'Changes saved' }))
      })
      router.push({ name: 'business-hours-list' })
    }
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
  return props.id ? i18n._(msg({ message: 'Edit' })) : i18n._(msg({ message: 'New', context: 'New business hours' }))
}

const isNewForm = computed(() => {
  return props.id ? false : true
})

const breadcrumbLinks = [
  { path: 'business-hours-list', label: i18n._(msg({ message: '{count, plural, one {Business hour} other {Business hours}}' }), { count: 2 }) },
  { path: '', label: breadCrumLabel() }
]

onMounted(async () => {
  if (props.id) {
    try {
      isLoading.value = true
      const resp = await api.getBusinessHours(props.id)
      businessHours.value = resp.data.data
    } catch (error) {
      emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
        variant: 'destructive',
        description: handleHTTPError(error).message
      })
    } finally {
      isLoading.value = false
    }
  }
})
</script>
