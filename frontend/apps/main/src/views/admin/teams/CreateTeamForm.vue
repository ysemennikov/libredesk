<template>
  <div class="mb-5">
    <CustomBreadcrumb :links="breadcrumbLinks" />
  </div>
  <TeamForm :initial-values="{}" :submitForm="submitForm" :isLoading="formLoading" :isNewForm="true" />
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { ref } from 'vue'
import TeamForm from '@/features/admin/teams/TeamForm.vue'
import { EMITTER_EVENTS } from '../../../constants/emitterEvents.js'
import { useEmitter } from '../../../composables/useEmitter'
import { handleHTTPError } from '@shared-ui/utils/http.js'
import { CustomBreadcrumb } from '@shared-ui/components/ui/breadcrumb'
import { useRouter } from 'vue-router'
import api from '../../../api'
import { useLingui } from '@lingui/vue'

const i18n = useLingui()

const formLoading = ref(false)
const router = useRouter()
const emitter = useEmitter()
const breadcrumbLinks = [
  { path: 'team-list', label: i18n._(msg({ message: '{count, plural, one {Team} other {Teams}}' }), { count: 2 }) },
  { path: '', label: i18n._(msg({ message: 'New', context: 'New team' })) }
]

const submitForm = (values) => {
  createTeam(values)
}

const createTeam = async (values) => {
  try {
    formLoading.value = true
    await api.createTeam(values)
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      description: i18n._(msg({ message: 'Changes saved' }))
    })
    router.push({ name: 'team-list' })
  } catch (error) {
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      title: 'Error',
      variant: 'destructive',
      description: handleHTTPError(error).message
    })
  } finally {
    formLoading.value = false
  }
}
</script>
