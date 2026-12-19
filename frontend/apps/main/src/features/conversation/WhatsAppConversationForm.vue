<template>
  <form @submit.prevent="createConversation" novalidate class="flex flex-col flex-1 min-h-0">
    <div class="shrink-0">
      <div :class="[ROW_CLASS, 'flex items-center gap-2']">
        <span :class="ROW_LABEL_CLASS">{{ t({ message: 'From' }) }}</span>
        <Select v-model="inboxId">
          <SelectTrigger :class="ROW_INPUT_CLASS" :aria-label="t(inboxMessage, { count: 1 })">
            <SelectValue :placeholder="t({ message: 'Select inbox' })" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem
                v-for="option in inboxStore.whatsappOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div :class="ROW_CLASS">
        <div class="flex items-center gap-2">
          <span :class="ROW_LABEL_CLASS">{{ t({ message: 'To' }) }}</span>
          <div v-if="!selectedContact || phoneCountryCode" class="w-fit shrink-0">
            <ComboBox
              v-model="phoneCountryCode"
              :items="allCountries"
              :placeholder="t({ message: 'Select' })"
              :buttonClass="phoneCountryCode ? COUNTRY_CODE_CLASS : `${COUNTRY_CODE_CLASS} text-muted-foreground/60`"
            >
              <template #item="{ item }">
                <div class="flex items-center gap-2">
                  <div class="w-7 h-7 flex items-center justify-center">
                    <span v-if="item.emoji">{{ item.emoji }}</span>
                  </div>
                  <span class="text-sm">{{ item.label }} ({{ item.calling_code }})</span>
                </div>
              </template>
              <template #selected="{ selected }">
                <div class="flex items-center gap-1.5">
                  <span v-if="selected" class="text-base">{{ selected.emoji }}</span>
                  <span v-if="selected && selected.calling_code" class="text-sm">{{
                    selected.calling_code
                  }}</span>
                </div>
              </template>
            </ComboBox>
          </div>
          <Input
            ref="phoneInputRef"
            type="tel"
            v-model="phoneNumber"
            :class="ROW_INPUT_CLASS"
            :aria-label="t(phoneNumberMessage, { count: 1 })"
            :placeholder="t({ message: 'Search or enter a number' })"
            @input="handleSearchContacts"
            @keydown="handleSearchKeydown"
            @blur="clearSearchResults"
            autocomplete="off"
          />
        </div>

        <ContactSearchResults
          :results="searchResults"
          :highlighted-index="highlightedIndex"
          @select="selectContact"
        >
          <template #default="{ contact }">
            <div class="min-w-0">
              <p class="font-medium">{{ contact.first_name }} {{ contact.last_name }}</p>
              <p class="text-xs text-muted-foreground truncate">
                {{ contactAddress(contact) }}
              </p>
              <p v-if="contact.email" class="text-xs text-muted-foreground truncate">
                {{ contact.email }}
              </p>
              <div
                v-if="contact.external_user_id"
                class="flex items-center gap-1 text-xs text-muted-foreground"
              >
                <IdCard :size="12" class="flex-shrink-0" />
                <span class="truncate">{{ contact.external_user_id }}</span>
              </div>
            </div>
          </template>
        </ContactSearchResults>
      </div>

      <div :class="[ROW_CLASS, 'flex items-center gap-2']">
          <span :class="ROW_LABEL_CLASS">{{ t(personNameNameMessage, { count: 1 }) }}</span>
        <Input
          type="text"
          v-model="firstName"
          :class="ROW_INPUT_CLASS"
          :placeholder="t(firstNameMessage, { count: 1 })"
          :aria-label="t(firstNameMessage, { count: 1 })"
          :disabled="!!selectedContact"
        />
        <Input
          type="text"
          v-model="lastName"
          :class="ROW_INPUT_CLASS"
          :placeholder="t(lastNameMessage, { count: 1 })"
          :aria-label="t(lastNameMessage, { count: 1 })"
          :disabled="!!selectedContact"
        />
      </div>

      <div :class="[ROW_CLASS, 'grid grid-cols-1 gap-y-1 py-1 sm:grid-cols-2 sm:gap-4']">
        <div class="flex items-center gap-2 min-w-0">
          <span :class="ROW_LABEL_CLASS">{{ t(teamMessage, { count: 1 }) }}</span>
          <SelectTeamCombobox
            v-model="teamId"
            include-none
            :button-class="isUnset(teamId) ? ROW_COMBOBOX_EMPTY_CLASS : ROW_COMBOBOX_CLASS"
          />
        </div>
        <div class="flex items-center gap-2 min-w-0">
          <span :class="ROW_LABEL_CLASS">{{ t(agentMessage, { count: 1 }) }}</span>
          <SelectAgentCombobox
            v-model="agentId"
            include-none
            block-away-reassigning
            :button-class="isUnset(agentId) ? ROW_COMBOBOX_EMPTY_CLASS : ROW_COMBOBOX_CLASS"
          />
        </div>
      </div>
    </div>

    <Alert v-if="existingConversation?.exists" class="m-3 w-auto">
      <AlertDescription class="flex items-center justify-between gap-4">
        <span>{{ existingConversationMessage }}</span>
        <Button
          v-if="existingConversation.uuid"
          type="button"
          size="sm"
          variant="outline"
          class="shrink-0"
          @click="openExistingConversation"
        >
          {{ t({ message: 'Open conversation' }) }}
        </Button>
      </AlertDescription>
    </Alert>

    <div v-else class="flex-1 flex flex-col min-h-0 px-3 pt-3">
      <p class="text-sm text-muted-foreground mb-2">{{ t(templateMessage, { count: 1 }) }}</p>

      <template v-if="inboxId">
        <WhatsAppTemplatePicker
          fill
          class="flex-1"
          :approved-templates="approvedTemplates"
          :selected-template="selectedTemplate"
          :template-params="templateParams"
          :placeholders="placeholders"
          :url-button-params="urlButtonParams"
          :rendered-preview="renderedPreview"
          :is-fetching="isFetchingTemplates"
          @pick="pickTemplate"
          @back="selectedTemplate = null"
          @update:param="(key, v) => (templateParams[key] = v)"
        />
      </template>
    </div>

    <div v-if="!existingConversation?.exists" class="flex justify-end px-3 py-2 shrink-0">
      <Button type="submit" :disabled="!canSubmit || loading" :isLoading="loading">
        {{ t({ message: 'Send template' }) }}
      </Button>
    </div>
  </form>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'

import { ref, computed, watch, onMounted } from 'vue'
import { useLingui } from '@lingui/vue'
import { IdCard } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { Alert, AlertDescription } from '@shared-ui/components/ui/alert'
import { Button } from '@shared-ui/components/ui/button'
import { Input } from '@shared-ui/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@shared-ui/components/ui/select'
import ComboBox from '@shared-ui/components/ui/combobox/ComboBox.vue'
import SelectAgentCombobox from '@main/components/combobox/SelectAgentCombobox.vue'
import SelectTeamCombobox from '@main/components/combobox/SelectTeamCombobox.vue'
import { EMITTER_EVENTS } from '@main/constants/emitterEvents.js'
import { useEmitter } from '@main/composables/useEmitter'
import { handleHTTPError } from '@shared-ui/utils/http.js'
import { useInboxStore } from '@main/stores/inbox'
import { useUserStore } from '@main/stores/user'
import { countryCallingOptions as allCountries } from '@shared-ui/constants/countries.js'
import { useWhatsAppTemplatePicker } from './useWhatsAppTemplatePicker.js'
import WhatsAppTemplatePicker from './WhatsAppTemplatePicker.vue'
import { useContactSearch } from './useContactSearch.js'
import ContactSearchResults from './ContactSearchResults.vue'
import api from '@/api'
import { useNewConversationDraft } from './useNewConversationDraft.js'
import { useClearBlockedSelfAssignee } from './useClearBlockedSelfAssignee.js'
import {
  ROW_CLASS,
  ROW_LABEL_CLASS,
  ROW_INPUT_CLASS,
  ROW_COMBOBOX_CLASS,
  ROW_COMBOBOX_EMPTY_CLASS,
  isUnset
} from '@/features/conversation/composerRowClasses.js'

const inboxMessage = msg({ message: '{count, plural, one {Inbox} other {Inboxes}}' })
const phoneNumberMessage = msg({ message: '{count, plural, one {Phone number} other {Phone numbers}}' })
const personNameNameMessage = msg({ message: '{count, plural, one {Name} other {Names}}', context: 'Person name' })
const firstNameMessage = msg({ message: '{count, plural, one {First name} other {First names}}' })
const lastNameMessage = msg({ message: '{count, plural, one {Last name} other {Last names}}' })
const teamMessage = msg({ message: '{count, plural, one {Team} other {Teams}}' })
const agentMessage = msg({ message: '{count, plural, one {Agent} other {Agents}}' })
const templateMessage = msg({ message: '{count, plural, one {Template} other {Templates}}' })

const COUNTRY_CODE_CLASS = 'h-9 min-w-16 border-0 bg-transparent px-0 font-normal shadow-none hover:bg-transparent'

const emit = defineEmits(['close'])
const props = defineProps({
  initialContact: { type: Object, default: null }
})

const i18n = useLingui()
const { t } = i18n
const router = useRouter()
const emitter = useEmitter()
const inboxStore = useInboxStore()
const userStore = useUserStore()

const {
  selectedTemplate,
  templateParams,
  approvedTemplates,
  placeholders,
  urlButtonParams,
  allParamsFilled,
  renderedPreview,
  isFetchingTemplates,
  pickTemplate,
  fetchTemplates
} = useWhatsAppTemplatePicker()

const inboxId = ref('')
const teamId = ref(null)
const agentId = ref(userStore.userID ? String(userStore.userID) : 'none')
useClearBlockedSelfAssignee(() => agentId.value, () => (agentId.value = 'none'))
const loading = ref(false)

const selectedContact = ref(null)
const phoneInputRef = ref(null)

const firstName = ref('')
const lastName = ref('')
const phoneCountryCode = ref('')
const phoneNumber = ref('')

const accountId = computed(() =>
  inboxStore.inboxes.find((inbox) => String(inbox.id) === inboxId.value)?.config?.waba_id
)

// WhatsApp numbers work across accounts. User IDs must belong to the sending account.
const contactAddress = (contact) => {
  const ids = contact?.channel_identities?.filter((id) => id.channel === 'whatsapp')
  if (!ids?.length) return contact?.phone_number
  const phone = ids.find((id) => /^\d+$/.test(id.identifier))
  if (phone) return phone.identifier
  return ids.find((id) => !inboxId.value || id.channel_account_ids?.includes(accountId.value))?.identifier
}

const contactCountryCode = (contact, address) =>
  address === contact.phone_number ? contact.phone_number_country_code || '' : ''

const setContact = (contact) => {
  const address = contactAddress(contact)
  selectedContact.value = address ? contact : null
  phoneNumber.value = address || ''
  phoneCountryCode.value = address ? contactCountryCode(contact, address) : ''
  firstName.value = selectedContact.value?.first_name || ''
  lastName.value = selectedContact.value?.last_name || ''
}

const { searchResults, highlightedIndex, handleSearchContacts, handleSearchKeydown, selectContact, clearSearchResults } =
  useContactSearch({
    getQuery: () => phoneNumber.value,
    filterResults: contactAddress,
    onSelect: setContact
  })

const draft = useNewConversationDraft('whatsapp')
let templateDraft = draft.value
const DRAFT_FIELDS = { inboxId, teamId, agentId, phoneCountryCode, phoneNumber, firstName, lastName }

onMounted(() => {
  if (draft.value) {
    selectedContact.value = draft.value.contact || null
    Object.entries(DRAFT_FIELDS).forEach(([key, field]) => {
      if (key in draft.value) field.value = draft.value[key]
    })
  }
  if (props.initialContact) selectContact(props.initialContact)
})

defineExpose({ focus: () => phoneInputRef.value?.$el?.focus() })

watch(inboxId, (id) => {
  clearSearchResults()
  if (selectedContact.value) setContact(selectedContact.value)
  const selection = templateDraft?.inboxId === id
    ? { templateId: templateDraft.templateId, params: templateDraft.templateParams }
    : {}
  templateDraft = null
  fetchTemplates(id, selection)
})

watch([selectedContact, ...Object.values(DRAFT_FIELDS), selectedTemplate, templateParams, isFetchingTemplates], () => {
  if (isFetchingTemplates.value) return
  const hasContent = selectedTemplate.value || [phoneNumber, firstName, lastName].some((f) => f.value?.trim())
  draft.value = hasContent
    ? {
        contact: selectedContact.value,
        templateId: selectedTemplate.value?.id ?? null,
        templateParams: { ...templateParams },
        ...Object.fromEntries(Object.entries(DRAFT_FIELDS).map(([k, f]) => [k, f.value]))
      }
    : null
}, { deep: true })

watch(
  () => props.initialContact,
  (contact) => {
    if (contact) selectContact(contact)
  }
)

const existingConversation = ref(null)
const existingConversationMessage = computed(() =>
  i18n._(
    existingConversation.value?.uuid
      ? msg({ message: 'This contact already has an open conversation in this inbox. Open it to send a template.' })
      : msg({ message: 'This contact already has an open conversation in this inbox that you cannot access. Ask an agent with access to send the template.' })
  )
)

watch([selectedContact, inboxId], async ([contact, inbox]) => {
  existingConversation.value = null
  if (!contact || !inbox) return
  try {
    const resp = await api.getWhatsAppOpenConversation(contact.id, Number(inbox))
    if (contact === selectedContact.value && inbox === inboxId.value) {
      existingConversation.value = resp.data.data
    }
  } catch {
    // A failed lookup leaves the form usable. The create call rejects a duplicate anyway.
  }
})

const goToConversation = (uuid) => {
  draft.value = null
  emit('close')
  router.push({ name: 'inbox-conversation', params: { uuid, type: 'assigned' } })
}

const openExistingConversation = () => goToConversation(existingConversation.value.uuid)

const hasContact = computed(() => {
  if (selectedContact.value) return true
  return (
    firstName.value.trim() !== '' &&
    phoneNumber.value.trim() !== '' &&
    phoneCountryCode.value !== ''
  )
})

const canSubmit = computed(
  () =>
    !!inboxId.value &&
    !!selectedTemplate.value &&
    allParamsFilled.value &&
    hasContact.value &&
    !existingConversation.value?.exists
)

watch([phoneNumber, phoneCountryCode], ([num, code]) => {
  const contact = selectedContact.value
  if (!contact) return
  if (num !== contactAddress(contact) || code !== contactCountryCode(contact, num)) {
    selectedContact.value = null
    firstName.value = ''
    lastName.value = ''
  }
})

const createConversation = async () => {
  if (!canSubmit.value) return
  loading.value = true
  try {
    const payload = {
      inbox_id: Number(inboxId.value),
      team_id: teamId.value && teamId.value !== 'none' ? Number(teamId.value) : null,
      agent_id: agentId.value && agentId.value !== 'none' ? Number(agentId.value) : null,
      whatsapp_template_id: selectedTemplate.value.id,
      whatsapp_template_params: { ...templateParams }
    }
    if (selectedContact.value) {
      payload.contact_id = selectedContact.value.id
    } else {
      payload.first_name = firstName.value
      payload.last_name = lastName.value
      payload.phone_number = phoneNumber.value
      payload.phone_number_country_code = phoneCountryCode.value
    }
    await api.createConversation(payload)
    draft.value = null
    emit('close')
  } catch (error) {
    const err = handleHTTPError(error)
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'destructive',
      description: err.message
    })
    if (err.data?.conversation_uuid) goToConversation(err.data.conversation_uuid)
  } finally {
    loading.value = false
  }
}
</script>
