<template>
  <form @submit="onSubmit" novalidate class="space-y-8 w-full">
    <fieldset class="workspace-fields min-w-0">
      <legend :class="SECTION_HEADING_CLASS">{{ t({ message: 'Workspace' }) }}</legend>
      <FormGrid class="workspace-grid">
        <FormField v-slot="{ field }" name="site_name">
          <FormItem>
            <FormLabel>{{ t({ message: 'Site name' }) }}</FormLabel>
            <FormControl>
              <Input type="text" v-bind="field" />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField v-slot="{ field }" name="root_url">
          <FormItem>
            <FormLabel>
              {{ t({ message: 'Root URL' }) }}
            </FormLabel>
            <FormControl>
              <Input type="text" v-bind="field" />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
        <FormField v-slot="{ componentField }" name="lang">
          <FormItem>
            <FormLabel>{{ t(languageMessage, { count: 1 }) }}</FormLabel>
            <FormControl>
              <Select v-bind="componentField" :modelValue="componentField.modelValue">
                <SelectTrigger>
                  <SelectValue :placeholder="t({ message: 'Select language', context: 'Application language setting' })" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem
                      v-for="lang in availableLanguages"
                      :key="lang.code"
                      :value="lang.code"
                    >
                      {{ lang.name }}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField v-slot="{ value, handleChange, handleBlur, meta }" name="timezone">
          <FormItem>
            <FormLabel>
              {{ t(timezoneMessage, { count: 1 }) }}
            </FormLabel>
            <FormControl>
              <ComboBox
                :model-value="value"
                :items="timeZoneOptions"
                virtual
                :default-label="value"
                :placeholder="t({ message: 'Select timezone' })"
                @update:model-value="(v) => handleChange(v, meta.validated)"
                @blur="handleBlur"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField v-slot="{ componentField }" name="business_hours_id">
          <FormItem>
            <FormLabel>
              {{ t(businessHourMessage, { count: 2 }) }}
            </FormLabel>
            <FormControl>
              <Select v-bind="componentField">
                <SelectTrigger>
                  <SelectValue :placeholder="t({ message: 'Select business hours' })" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem v-for="bh in businessHours" :key="bh.id" :value="bh.id">
                      {{ bh.name }}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
      </FormGrid>
      <FormGrid class="workspace-grid mt-5">
        <FormField v-slot="{ componentField, handleChange }" name="show_conversation_subject">
          <FormItem>
            <SwitchField
              :title="t({ message: 'Show subject in conversation list' })"
              :description="t({ message: 'Display the conversation subject line in the conversation list when available.' })"
              :checked="componentField.modelValue"
              @update:checked="handleChange"
            />
          </FormItem>
        </FormField>
        <FormField v-slot="{ componentField, handleChange }" name="block_assign_away_reassigning">
          <FormItem>
            <SwitchField
              :title="t({ message: 'Block assigning conversations to agents who are away and reassigning' })"
              :description="t({ message: 'Agents who are only away can still be assigned conversations.' })"
              :checked="componentField.modelValue"
              @update:checked="handleChange"
            />
          </FormItem>
        </FormField>
      </FormGrid>
    </fieldset>
    <fieldset class="min-w-0">
      <legend :class="SECTION_HEADING_CLASS">{{ t({ message: 'Branding' }) }}</legend>
      <FormGrid>
        <FormField v-slot="{ field }" name="logo_url" :value="props.initialValues.logo_url">
          <FormItem>
            <FormLabel>{{ t({ message: 'Logo URL' }) }}</FormLabel>
            <FormControl>
              <Input type="text" v-bind="field" />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
        <FormField v-slot="{ field }" name="favicon_url" :value="props.initialValues.favicon_url">
          <FormItem>
            <FormLabel>{{ t({ message: 'Favicon URL' }) }}</FormLabel>
            <FormControl>
              <Input type="text" v-bind="field" />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
      </FormGrid>
    </fieldset>
    <fieldset class="min-w-0">
      <legend :class="SECTION_HEADING_CLASS">{{ t(fileMessage, { count: 2 }) }}</legend>
      <FormGrid>
        <FormField
          v-slot="{ field }"
          name="max_file_upload_size"
          :value="props.initialValues.max_file_upload_size"
        >
          <FormItem>
            <FormLabel>
              {{ t({ message: 'Max allowed file upload size' }) }}
            </FormLabel>
            <FormControl>
              <Input type="number" placeholder="10" v-bind="field" />
            </FormControl>
            <FormDescription>
              {{ t({ message: 'Max allowed file upload size in MB.' }) }}
            </FormDescription>
            <FormMessage />
          </FormItem>
        </FormField>
        <FormField name="allowed_file_upload_extensions" v-slot="{ componentField, handleChange }">
          <FormItem>
            <FormLabel>
              {{ t({ message: 'Allowed file upload extensions' }) }}
            </FormLabel>
            <FormControl>
              <TagsInput :modelValue="componentField.modelValue" @update:modelValue="handleChange">
                <TagsInputItem v-for="item in componentField.modelValue" :key="item" :value="item">
                  <TagsInputItemText />
                  <TagsInputItemDelete />
                </TagsInputItem>
                <TagsInputInput placeholder="jpg" />
              </TagsInput>
            </FormControl>
            <FormDescription>
              {{ t({ message: 'Use `*` to permit all file types. For example: `jpg, png, pdf`' }) }}
            </FormDescription>
            <FormMessage />
          </FormItem>
        </FormField>
      </FormGrid>
    </fieldset>
    <div class="flex pt-4">
      <Button type="submit" :isLoading="formLoading">{{ submitLabel }}</Button>
    </div>
  </form>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'

const languageMessage = msg({ message: '{count, plural, one {Language} other {Languages}}' })
const timezoneMessage = msg({ message: '{count, plural, one {Timezone} other {Timezones}}' })
const businessHourMessage = msg({ message: '{count, plural, one {Business hour} other {Business hours}}' })
const fileMessage = msg({ message: '{count, plural, one {File} other {Files}}' })

const SECTION_HEADING_CLASS = 'mb-4 ui-heading'

import FormGrid from '@shared-ui/components/FormGrid.vue'
import { watch, ref, onMounted } from 'vue'
import { Button } from '@shared-ui/components/ui/button/index.js'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { createFormSchema } from './formSchema.js'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription
} from '@shared-ui/components/ui/form/index.js'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@shared-ui/components/ui/select/index.js'
import {
  TagsInput,
  TagsInputInput,
  TagsInputItem,
  TagsInputItemDelete,
  TagsInputItemText
} from '@shared-ui/components/ui/tags-input/index.js'
import { Input } from '@shared-ui/components/ui/input/index.js'
import { EMITTER_EVENTS } from '@main/constants/emitterEvents.js'
import { useEmitter } from '@main/composables/useEmitter.js'
import { handleHTTPError } from '@shared-ui/utils/http.js'
import { timeZoneOptions } from '@main/constants/timezones.js'
import ComboBox from '@shared-ui/components/ui/combobox/ComboBox.vue'
import { useLingui } from '@lingui/vue'
import SwitchField from '@shared-ui/components/SwitchField.vue'
import api from '@main/api/index.js'

const emitter = useEmitter()
const i18n = useLingui()
const { t } = i18n
const businessHours = ref({})
const formLoading = ref(false)
const props = defineProps({
  initialValues: {
    type: Object,
    required: false
  },
  availableLanguages: {
    type: Array,
    default: () => []
  },
  submitForm: {
    type: Function,
    required: true
  },
  submitLabel: {
    type: String,
    required: false,
    default: ''
  },
  isLoading: {
    type: Boolean,
    default: false
  }
})

const submitLabel = props.submitLabel || i18n._(msg({ message: 'Save' }))
const form = useForm({
  validationSchema: toTypedSchema(createFormSchema(i18n))
})

onMounted(() => {
  fetchBusinessHours()
})

const fetchBusinessHours = async () => {
  try {
    const response = await api.getAllBusinessHours()
    // Convert business hours id to string
    response.data.data.forEach((bh) => {
      bh.id = bh.id.toString()
    })
    businessHours.value = response.data.data
  } catch (error) {
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'destructive',
      description: handleHTTPError(error).message
    })
  }
}

const onSubmit = form.handleSubmit(async (values) => {
  try {
    formLoading.value = true
    await props.submitForm(values)
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      description: i18n._(msg({ message: 'Changes saved' }))
    })
  } catch (error) {
    emitter.emit(EMITTER_EVENTS.SHOW_TOAST, {
      variant: 'destructive',
      description: handleHTTPError(error).message
    })
  } finally {
    formLoading.value = false
  }
})

// Watch for changes in initialValues and update the form.
watch(
  () => props.initialValues,
  (newValues) => {
    if (Object.keys(newValues).length === 0) {
      return
    }
    // Convert business hours id to string
    if (newValues.business_hours_id)
      newValues.business_hours_id = newValues.business_hours_id.toString()
    form.setValues(newValues, false)
  },
  { deep: true }
)
</script>

<style scoped>
.workspace-fields {
  container-type: inline-size;
}

.workspace-grid.form-grid {
  grid-template-columns: minmax(0, 1fr);
}

@container (min-width: 32rem) {
  .workspace-grid.form-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
