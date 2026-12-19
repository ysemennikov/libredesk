<template>
  <Spinner v-if="formLoading"></Spinner>
  <form @submit="onSubmit" class="space-y-6 w-full" :class="{ 'opacity-50': formLoading }">
    <FormField v-slot="{ componentField }" name="name">
      <FormItem>
        <FormLabel>{{ t(nameMessage, { count: 1 }) }} </FormLabel>
        <FormControl>
          <Input type="text" placeholder="" v-bind="componentField" />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="message_content">
      <FormItem>
        <div class="flex items-center gap-1">
          <FormLabel>{{ t({ message: 'Response to be sent when macro is used (optional)' }) }}</FormLabel>
          <MessageVariablesHelp />
        </div>
        <FormControl>
          <div class="box p-2 h-96 min-h-96">
            <Editor
              v-model:htmlContent="componentField.modelValue"
              @update:htmlContent="(value) => componentField.onChange(value)"
              :placeholder="t({ message: 'Shift + Enter to add a new line.' })"
            />
          </div>
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField
      v-slot="{ componentField }"
      name="actions"
      :validate-on-blur="false"
      :validate-on-change="false"
    >
      <FormItem>
        <FormLabel>
          {{ t(actionMessage, { count: 2 }) }} ({{ t(optionalMessage, { count: 1 }) }})
        </FormLabel>
        <FormControl>
          <ActionBuilder
            v-model:actions="componentField.modelValue"
            :config="actionConfig"
            @update:actions="(value) => componentField.onChange(value)"
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormGrid>
      <FormField v-slot="{ componentField, handleChange }" name="visible_when">
        <FormItem>
          <FormLabel>{{ t({ message: 'Visible when' }) }}</FormLabel>
          <FormControl>
            <SelectTag
              :items="[
                { label: t({ message: 'Replying' }), value: 'replying' },
                {
                  label: t({ message: 'Starting conversation' }),
                  value: 'starting_conversation'
                },
                {
                  label: t({ message: 'Adding private notes' }),
                  value: 'adding_private_note'
                }
              ]"
              v-model="componentField.modelValue"
              @update:modelValue="handleChange"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <FormField
        v-slot="{ componentField }"
        name="visibility"
        :validate-on-blur="false"
        :validate-on-change="false"
        :validate-on-input="false"
        :validate-on-mount="false"
        :validate-on-model-update="false"
      >
        <FormItem>
          <FormLabel>{{ t(visibilityMessage, { count: 1 }) }}</FormLabel>
          <FormControl>
            <Select v-bind="componentField">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">{{ t({ message: 'All agents' }) }}</SelectItem>
                  <SelectItem value="team">{{ t(teamMessage, { count: 1 }) }}</SelectItem>
                  <SelectItem value="user">{{ t(agentMessage, { count: 1 }) }}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <FormField
        v-if="form.values.visibility === 'team'"
        v-slot="{ componentField }"
        name="team_id"
      >
        <FormItem>
          <FormLabel>{{ t(teamMessage, { count: 1 }) }}</FormLabel>
          <FormControl>
            <SelectTeamCombobox v-bind="componentField" />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <FormField
        v-if="form.values.visibility === 'user'"
        v-slot="{ componentField }"
        name="user_id"
      >
        <FormItem>
          <FormLabel>{{ t(agentMessage, { count: 1 }) }}</FormLabel>
          <FormControl>
            <SelectAgentCombobox v-bind="componentField" />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>
    </FormGrid>
    <Button type="submit" :isLoading="isLoading">{{ submitLabel }}</Button>
  </form>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import MessageVariablesHelp from '@main/components/editor/MessageVariablesHelp.vue'
import FormGrid from '@shared-ui/components/FormGrid.vue'
import { ref, watch, computed } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { Button } from '@shared-ui/components/ui/button/index.js'
import { Spinner } from '@shared-ui/components/ui/spinner/index.js'
import { Input } from '@shared-ui/components/ui/input/index.js'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@shared-ui/components/ui/form/index.js'
import ActionBuilder from '@/features/admin/macros/ActionBuilder.vue'
import { useConversationFilters } from '@main/composables/useConversationFilters.js'
import { getTextFromHTML } from '@shared-ui/utils/string'
import { createFormSchema } from './formSchema.js'
import SelectAgentCombobox from '@main/components/combobox/SelectAgentCombobox.vue'
import SelectTeamCombobox from '@main/components/combobox/SelectTeamCombobox.vue'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectTag
} from '@shared-ui/components/ui/select/index.js'
import { useLingui } from '@lingui/vue'
import Editor from '@main/components/editor/ConversationEditor.vue'

const nameMessage = msg({ message: '{count, plural, one {Name} other {Names}}' })
const actionMessage = msg({ message: '{count, plural, one {Action} other {Actions}}' })
const optionalMessage = msg({ message: '{count, plural, one {Optional} other {Optionals}}' })
const visibilityMessage = msg({ message: '{count, plural, one {Visibility} other {Visibilities}}' })
const teamMessage = msg({ message: '{count, plural, one {Team} other {Teams}}' })
const agentMessage = msg({ message: '{count, plural, one {Agent} other {Agents}}' })

const { macroActions } = useConversationFilters()
const i18n = useLingui()
const { t } = i18n
const formLoading = ref(false)
const props = defineProps({
  initialValues: {
    type: Object,
    default: () => ({})
  },
  submitForm: {
    type: Function,
    required: true
  },
  submitLabel: {
    type: String,
    default: ''
  },
  isLoading: {
    type: Boolean,
    default: false
  }
})

const submitLabel = computed(() => {
  return (
    props.submitLabel ||
    (props.initialValues.id ? i18n._(msg({ message: 'Save' })) : i18n._(msg({ message: 'Create' })))
  )
})
const form = useForm({
  validationSchema: toTypedSchema(createFormSchema(i18n)),
  initialValues: {
    visible_when: props.initialValues.visible_when || [
      'replying',
      'starting_conversation',
      'adding_private_note'
    ],
    visibility: props.initialValues.visibility || 'all'
  }
})

const actionConfig = ref({
  actions: macroActions,
  typePlaceholder: i18n._(msg({ message: 'Select action' })),
  valuePlaceholder: i18n._(msg({ message: 'Select value' })),
  addButtonText: i18n._(msg({ message: 'Add action' }))
})

const onSubmit = form.handleSubmit(async (values) => {
  // If the text of HTML is empty then set the HTML to empty string
  const textContent = getTextFromHTML(values.message_content)
  if (textContent.length === 0) {
    values.message_content = ''
  }
  props.submitForm(values)
})

watch(
  () => props.initialValues,
  (newValues) => {
    if (Object.keys(newValues).length === 0) return
    form.setValues(newValues, false)
  },
  { immediate: true }
)
</script>
