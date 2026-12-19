<template>
  <form @submit="onSubmit" novalidate class="tool-form space-y-6 w-full">
    <FormField v-slot="{ componentField, handleChange }" name="enabled">
      <FormItem>
        <SwitchField
          :title="t({ message: 'Enabled' })"
          :checked="componentField.modelValue"
          @update:checked="handleChange"
        />
      </FormItem>
    </FormField>

    <FormGrid>
      <FormField v-slot="{ componentField }" name="display_name">
        <FormItem>
          <FormLabel>{{ t(nameMessage, { count: 1 }) }}</FormLabel>
          <FormControl>
            <Input type="text" v-bind="componentField" />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>
      <FormField v-slot="{ componentField }" name="name">
        <FormItem>
          <FormLabel>{{ t(keyMessage, { count: 1 }) }}</FormLabel>
          <FormControl>
            <Input type="text" v-bind="componentField" />
          </FormControl>
          <FormDescription>{{ t({ message: 'Letters, numbers, hyphen and underscore only, up to 64 characters.' }) }}</FormDescription>
          <FormMessage />
        </FormItem>
      </FormField>
    </FormGrid>

    <FormGrid class="tool-connection-grid">
      <FormField v-slot="{ componentField }" name="url">
        <FormItem>
          <FormLabel>{{ t(urlMessage, { count: 1 }) }}</FormLabel>
          <FormControl>
            <Input
              type="text"
              placeholder="https://api.example.com/orders/lookup"
              v-bind="componentField"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <FormField v-slot="{ componentField }" name="method">
        <FormItem>
          <FormLabel>{{ t({ message: 'Method' }) }}</FormLabel>
          <FormControl>
            <Select v-bind="componentField">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem v-for="m in methods" :key="m" :value="m">{{ m }}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>
    </FormGrid>

    <FormField v-slot="{ componentField }" name="description">
      <FormItem>
        <FormLabel>{{ t(descriptionMessage, { count: 1 }) }}</FormLabel>
        <FormControl>
          <Textarea
            rows="3"
            :placeholder="t({ message: 'Looks up an order\'\'s status and delivery date by order ID.' })"
            v-bind="componentField"
          />
        </FormControl>
        <FormDescription>{{ t({ message: 'The model reads this to decide when to call the tool, so describe what it does and when it should be used.' }) }}</FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField, handleChange, meta }" name="headers">
      <FormItem>
        <FormLabel>{{ t(httpRequestHeadersHeaderMessage, { count: 2 }) }}</FormLabel>
        <FormControl>
          <ToolHeadersField
            :modelValue="componentField.modelValue"
            @update:modelValue="(v) => handleChange(v, meta.validated)"
          />
        </FormControl>
        <FormDescription>{{ t({ message: 'Sent with every request to this tool\'\'s URL. Values are encrypted at rest.' }) }}</FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="parameters">
      <FormItem>
        <div class="flex items-center justify-between">
          <FormLabel>{{ t({ message: 'Parameters (JSON schema)' }) }}</FormLabel>
          <Button
            v-if="!componentField.modelValue"
            type="button"
            variant="ghost"
            size="sm"
            @click="insertParametersExample"
          >
            {{ t({ message: 'Insert example' }) }}
          </Button>
        </div>
        <FormControl>
          <Textarea
            rows="16"
            class="font-mono text-sm"
            :placeholder="parametersPlaceholder"
            v-bind="componentField"
          />
        </FormControl>
        <FormDescription>{{ t({ message: 'Arguments the model can pass when calling this tool. Leave blank for a single text input.' }) }}</FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="requires_verification">
      <FormItem>
        <SwitchField
          :title="t({ message: 'Require verified contact' })"
          :description="t({ message: 'The assistant emails the customer a one-time code and runs this tool only after they enter it. Copilot and Generate Reply run it without the code, since a human agent asks for it there.' })"
          :checked="componentField.modelValue"
          @update:checked="onToggleVerification"
        />
      </FormItem>
    </FormField>

    <fieldset class="min-w-0">
      <legend class="ui-heading mb-4">
        {{ t({ message: 'Agent access' }) }}
      </legend>
      <div class="space-y-5">
        <FormField v-slot="{ componentField, handleChange }" name="copilot_enabled">
          <FormItem>
            <SwitchField
              :title="t({ message: 'Available in Copilot' })"
              :checked="componentField.modelValue"
              @update:checked="handleChange"
            />
          </FormItem>
        </FormField>

        <FormField v-slot="{ componentField, handleChange }" name="generate_reply_enabled">
          <FormItem>
            <SwitchField
              :title="t({ message: 'Available in Generate Reply' })"
              :checked="componentField.modelValue"
              @update:checked="handleChange"
            />
          </FormItem>
        </FormField>

        <FormField v-slot="{ componentField, handleChange }" name="requires_agent_approval">
          <FormItem>
            <SwitchField
              :title="t({ message: 'Require agent approval' })"
              :description="t({ message: 'The tool pauses before it runs, and an agent approves or declines it. Keep this on for tools that change data.' })"
              :checked="componentField.modelValue"
              :disabled="!hasAgentSurface"
              @update:checked="handleChange"
            />
          </FormItem>
        </FormField>
      </div>
    </fieldset>

    <div class="flex justify-end">
      <Button type="submit" :isLoading="formLoading">
        {{ isEditing ? t({ message: 'Save' }) : t({ message: 'Create' }) }}
      </Button>
    </div>
  </form>

  <AlertDialog :open="confirmTurnOffOpen" @update:open="onConfirmDialogOpenChange">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ t({ message: 'Turn off customer authentication?' }) }}</AlertDialogTitle>
        <AlertDialogDescription as="div" class="space-y-3">
          <p>{{ t({ message: 'With verification on, Libredesk emails the customer a one-time code and runs this tool only after they enter it. Turning it off lets anyone in the chat trigger the tool.' }) }}</p>
          <p>{{ t({ message: 'If the tool accesses sensitive data or performs actions, your endpoint must authenticate the customer itself. Every request carries an X-Libredesk-Contact-Verified header.' }) }}</p>
          <a
            href="https://docs.libredesk.io/configuration/ai#writing-a-custom-tool"
            target="_blank"
            rel="noopener noreferrer"
            class="link-style"
          >
            {{ t({ message: 'Learn more' }) }}
          </a>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>
          {{ t({ message: 'Keep authentication on' }) }}
        </AlertDialogCancel>
        <AlertDialogAction variant="destructive" @click="confirmTurnOff">
          {{ t({ message: 'Turn off' }) }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import FormGrid from '@shared-ui/components/FormGrid.vue'
import { computed, ref, watch } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import { Button } from '@shared-ui/components/ui/button/index.js'
import { Input } from '@shared-ui/components/ui/input/index.js'
import { Textarea } from '@shared-ui/components/ui/textarea/index.js'
import SwitchField from '@shared-ui/components/SwitchField.vue'
import ToolHeadersField from '@/features/admin/ai/ToolHeadersField.vue'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@shared-ui/components/ui/select/index.js'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@shared-ui/components/ui/form/index.js'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@shared-ui/components/ui/alert-dialog/index.js'
import { useLingui } from '@lingui/vue'

const nameMessage = msg({ message: '{count, plural, one {Name} other {Names}}' })
const keyMessage = msg({ message: '{count, plural, one {Key} other {Keys}}' })
const urlMessage = msg({ message: '{count, plural, one {URL} other {URLs}}' })
const descriptionMessage = msg({ message: '{count, plural, one {Description} other {Descriptions}}' })
const httpRequestHeadersHeaderMessage = msg({ message: '{count, plural, one {Header} other {Headers}}', context: 'HTTP request headers' })

const methods = ['GET', 'POST']

const parametersPlaceholder = `{
  "type": "object",
  "properties": {
    "order_id": { "type": "string", "description": "The order ID to look up" }
  },
  "required": ["order_id"]
}`

const props = defineProps({
  initialValues: { type: Object, default: () => ({}) },
  isEditing: { type: Boolean, default: false },
  submitForm: { type: Function, required: true }
})

const i18n = useLingui()
const { t } = i18n
const formLoading = ref(false)

const form = useForm({
  validationSchema: toTypedSchema(
    z.object({
      display_name: z
        .string({ required_error: i18n._(msg({ message: 'Required' })) })
        .trim()
        .min(1, { message: i18n._(msg({ message: 'Required' })) })
        .max(140, { message: i18n._(msg({ message: 'Must be at most {max} characters' }), { max: 140 }) }),
      name: z
        .string({ required_error: i18n._(msg({ message: 'Required' })) })
        .min(1, { message: i18n._(msg({ message: 'Required' })) })
        .max(64, { message: i18n._(msg({ message: 'Letters, numbers, hyphen and underscore only, up to 64 characters.' })) })
        .regex(/^[A-Za-z0-9_-]+$/, { message: i18n._(msg({ message: 'Letters, numbers, hyphen and underscore only, up to 64 characters.' })) }),
      description: z.string().optional(),
      url: z
        .string({ required_error: i18n._(msg({ message: 'Required' })) })
        .min(1, { message: i18n._(msg({ message: 'Required' })) }),
      method: z.string().optional(),
      headers: z
        .array(z.object({ key: z.string(), value: z.string() }))
        .optional()
        .refine((headers) => (headers ?? []).every((h) => !!h.key.trim() === !!h.value.trim()), {
          message: i18n._(msg({ message: 'Enter both a name and a value for every header, or remove the incomplete one.' }))
        }),
      parameters: z.string().optional(),
      enabled: z.boolean().optional(),
      requires_verification: z.boolean(),
      copilot_enabled: z.boolean(),
      generate_reply_enabled: z.boolean(),
      requires_agent_approval: z.boolean()
    })
  ),
  initialValues: {
    display_name: '',
    name: '',
    description: '',
    url: '',
    method: 'POST',
    headers: [],
    parameters: '',
    enabled: true,
    requires_verification: true,
    copilot_enabled: false,
    generate_reply_enabled: false,
    requires_agent_approval: true
  }
})

const generateKeyFromName = (name) =>
  (name || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 64)

// A new tool's key follows its name until the key is edited by hand. An existing tool's key changes only when edited directly.
watch(
  () => form.values.display_name,
  (displayName, previousDisplayName) => {
    if (props.isEditing || form.values.name !== generateKeyFromName(previousDisplayName)) return
    form.setFieldError('name', undefined)
    form.setFieldValue('name', generateKeyFromName(displayName), false)
  }
)

const hasAgentSurface = computed(
  () => form.values.copilot_enabled || form.values.generate_reply_enabled
)
const insertParametersExample = () => {
  form.setFieldValue('parameters', parametersPlaceholder, false)
}

const confirmTurnOffOpen = ref(false)

const onToggleVerification = (checked) => {
  if (!checked) {
    confirmTurnOffOpen.value = true
    return
  }
  form.setFieldValue('requires_verification', true, false)
}

const confirmTurnOff = () => {
  form.setFieldValue('requires_verification', false, false)
  confirmTurnOffOpen.value = false
}

const onConfirmDialogOpenChange = (open) => {
  confirmTurnOffOpen.value = open
}

watch(
  () => props.initialValues,
  (values) => {
    form.setValues(
      {
        display_name: values.display_name || '',
        name: values.name || '',
        description: values.description || '',
        url: values.url || '',
        method: values.method || 'POST',
        headers: values.auth?.headers || [],
        parameters:
          values.parameters && Object.keys(values.parameters).length
            ? JSON.stringify(values.parameters, null, 2)
            : '',
        enabled: values.enabled ?? true,
        requires_verification: values.requires_verification ?? true,
        copilot_enabled: values.copilot_enabled ?? false,
        generate_reply_enabled: values.generate_reply_enabled ?? false,
        requires_agent_approval: values.requires_agent_approval ?? true
      },
      false
    )
    form.setErrors({})
  },
  { immediate: true, deep: true }
)

const onSubmit = form.handleSubmit(async (values) => {
  let parameters = {}
  if (values.parameters && values.parameters.trim()) {
    try {
      parameters = JSON.parse(values.parameters)
    } catch {
      form.setFieldError('parameters', i18n._(msg({ message: 'Invalid JSON. Check for a missing comma, quote, or bracket.' })))
      return
    }
  }

  const headers = (values.headers || [])
    .map((h) => ({ key: h.key.trim(), value: h.value.trim() }))
    .filter((h) => h.key && h.value)

  try {
    formLoading.value = true
    await props.submitForm({
      display_name: values.display_name,
      name: values.name,
      description: values.description || '',
      url: values.url,
      method: values.method || 'POST',
      enabled: !!values.enabled,
      requires_verification: values.requires_verification !== false,
      copilot_enabled: !!values.copilot_enabled,
      generate_reply_enabled: !!values.generate_reply_enabled,
      requires_agent_approval: values.requires_agent_approval !== false,
      auth: { headers },
      parameters
    })
  } finally {
    formLoading.value = false
  }
})
</script>

<style scoped>
.tool-form {
  container-type: inline-size;
}

.tool-connection-grid.form-grid {
  grid-template-columns: minmax(0, 1fr);
}

@container (min-width: 40rem) {
  .tool-connection-grid.form-grid {
    grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr);
  }
}
</style>
