<template>
  <div class="mb-5">
    <CustomBreadcrumb :links="breadcrumbLinks" />
  </div>
  <LoadingOverlay :loading="isLoading">
    <WebhookForm ref="formEl" @submit.prevent="onSubmit" :form="form" :isNewForm="isNewForm">
      <template #footer>
        <div class="flex space-x-3">
          <Button type="submit" :isLoading="formLoading">
            {{ isNewForm ? t({ message: 'Create' }) : t({ message: 'Save' }) }}
          </Button>
          <Button
            v-if="!isNewForm"
            type="button"
            variant="outline"
            :isLoading="testLoading"
            @click="handleTestWebhook"
          >
            {{
              t({ message: 'Send test' })
            }}
          </Button>
        </div>
      </template>
    </WebhookForm>
  </LoadingOverlay>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { onMounted, ref, computed, nextTick } from 'vue'
import api from '../../../api'
import WebhookForm from '@/features/admin/webhooks/WebhookForm.vue'
import LoadingOverlay from '@/components/layout/LoadingOverlay.vue'
import { CustomBreadcrumb } from '@shared-ui/components/ui/breadcrumb'
import { Button } from '@shared-ui/components/ui/button'
import { EMITTER_EVENTS } from '../../../constants/emitterEvents.js'
import { useEmitter } from '../../../composables/useEmitter'
import { handleHTTPError } from '@shared-ui/utils/http.js'
import { useLingui } from '@lingui/vue'
import { useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { createFormSchema } from '../../../features/admin/webhooks/formSchema.js'

const router = useRouter()
const i18n = useLingui()
const { t } = i18n
const emitter = useEmitter()
const isLoading = ref(false)
const formLoading = ref(false)
const testLoading = ref(false)
const formEl = ref(null)

const props = defineProps({
  id: {
    type: String,
    required: false
  }
})

const form = useForm({
  validationSchema: toTypedSchema(createFormSchema(i18n)),
  initialValues: {
    name: '',
    url: '',
    events: [],
    secret: '',
    is_active: true,
    headers: '{}'
  }
})

const onSubmit = form.handleSubmit(async (values) => {
  try {
    formLoading.value = true

    let toastDescription = ''
    if (props.id) {
      await api.updateWebhook(props.id, values)
      toastDescription = i18n._(msg({ message: 'Changes saved' }))
    } else {
      await api.createWebhook(values)
      router.push({ name: 'webhook-list' })
      toastDescription = i18n._(msg({ message: 'Changes saved' }))
    }
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'success',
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
}, async () => {
  await nextTick()
  formEl.value?.$el.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center' })
})

const handleTestWebhook = async () => {
  if (!props.id) return

  try {
    testLoading.value = true
    await api.testWebhook(props.id)
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'success',
      description: i18n._(msg({ message: 'Webhook sent successfully' }))
    })
  } catch (error) {
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'destructive',
      description: handleHTTPError(error).message
    })
  } finally {
    testLoading.value = false
  }
}

const breadCrumLabel = () => {
  return props.id ? i18n._(msg({ message: 'Edit' })) : i18n._(msg({ message: 'New', context: 'New webhook' }))
}

const isNewForm = computed(() => {
  return props.id ? false : true
})

const breadcrumbLinks = [
  { path: 'webhook-list', label: i18n._(msg({ message: '{count, plural, one {Webhook} other {Webhooks}}' }), { count: 1 }) },
  { path: '', label: breadCrumLabel() }
]

onMounted(async () => {
  if (props.id) {
    try {
      isLoading.value = true
      const resp = await api.getWebhook(props.id)
      form.setValues(resp.data.data, false)
      // The secret is already masked by the backend, no need to modify it here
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
