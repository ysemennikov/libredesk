<template>
  <form @submit="onSubmit" novalidate class="space-y-6 w-full">
    <FormField v-slot="{ componentField, handleChange }" name="enabled">
      <FormItem>
        <SwitchField
          :title="t({ message: 'Enabled' })"
          :checked="componentField.modelValue"
          @update:checked="handleChange"
        />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="title">
      <FormItem>
        <FormLabel>{{ t(titleMessage, { count: 1 }) }}</FormLabel>
        <FormControl>
          <Input type="text" :placeholder="t({ message: 'Refund policy' })" v-bind="componentField" />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="content">
      <FormItem>
        <FormLabel>{{ t(contentMessage, { count: 1 }) }}</FormLabel>
        <FormControl>
          <Textarea
            class="min-h-[420px] max-h-[60vh]"
            :placeholder="t({ message: 'We offer refunds within 30 days of purchase. To request one, ...' })"
            v-bind="componentField"
          />
        </FormControl>
        <FormDescription>{{ t({ message: 'The assistant searches this text to answer customer questions, so write it as a self-contained answer rather than a fragment.' }) }}</FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <DialogFooter class="mt-10">
      <Button type="submit" :isLoading="formLoading">
        {{ isEditing ? t({ message: 'Save' }) : t({ message: 'Create' }) }}
      </Button>
    </DialogFooter>
  </form>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { ref, watch } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import { Button } from '@shared-ui/components/ui/button/index.js'
import { Input } from '@shared-ui/components/ui/input/index.js'
import { Textarea } from '@shared-ui/components/ui/textarea/index.js'
import { DialogFooter } from '@shared-ui/components/ui/dialog/index.js'
import SwitchField from '@shared-ui/components/SwitchField.vue'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@shared-ui/components/ui/form/index.js'
import { useLingui } from '@lingui/vue'

const titleMessage = msg({ message: '{count, plural, one {Title} other {Titles}}' })
const contentMessage = msg({ message: '{count, plural, one {Content} other {Contents}}' })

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
      title: z.string({ required_error: i18n._(msg({ message: 'Required' })) }).min(1, {
        message: i18n._(msg({ message: 'Required' }))
      }),
      content: z.string({ required_error: i18n._(msg({ message: 'Required' })) }).min(1, {
        message: i18n._(msg({ message: 'Required' }))
      }),
      enabled: z.boolean().optional()
    })
  ),
  initialValues: {
    title: '',
    content: '',
    enabled: true
  }
})

watch(
  () => props.initialValues,
  (values) => {
    form.setValues(
      {
        title: values.title || '',
        content: values.content || '',
        enabled: values.enabled ?? true
      },
      false
    )
    form.setErrors({})
  },
  { immediate: true, deep: true }
)

const onSubmit = form.handleSubmit(async (values) => {
  try {
    formLoading.value = true
    await props.submitForm({
      title: values.title,
      content: values.content || '',
      enabled: !!values.enabled
    })
  } finally {
    formLoading.value = false
  }
})
</script>
