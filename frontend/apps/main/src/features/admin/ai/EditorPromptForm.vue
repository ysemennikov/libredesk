<template>
  <form @submit="onSubmit" novalidate class="space-y-6 w-full">
    <FormField v-slot="{ componentField }" name="title">
      <FormItem>
        <FormLabel>{{ t(titleMessage, { count: 1 }) }}</FormLabel>
        <FormControl>
          <Input
            type="text"
            :placeholder="t({ message: 'Make it friendlier' })"
            v-bind="componentField"
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="content">
      <FormItem>
        <FormLabel>{{ t(contentMessage, { count: 1 }) }}</FormLabel>
        <FormControl>
          <Textarea
            class="min-h-[240px] max-h-[60vh]"
            :placeholder="t({ message: 'Rewrite the text in a warm, friendly tone while keeping the original meaning.' })"
            v-bind="componentField"
          />
        </FormControl>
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
import {
  FormControl,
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
      title: z
        .string({ required_error: i18n._(msg({ message: 'Required' })) })
        .min(1, { message: i18n._(msg({ message: 'Required' })) })
        .max(140),
      content: z
        .string({ required_error: i18n._(msg({ message: 'Required' })) })
        .min(1, { message: i18n._(msg({ message: 'Required' })) })
    })
  ),
  initialValues: { title: '', content: '' }
})

watch(
  () => props.initialValues,
  (values) => {
    form.setValues({ title: values.title || '', content: values.content || '' }, false)
    form.setErrors({})
  },
  { immediate: true, deep: true }
)

const onSubmit = form.handleSubmit(async (values) => {
  try {
    formLoading.value = true
    await props.submitForm({ title: values.title, content: values.content })
  } finally {
    formLoading.value = false
  }
})
</script>
