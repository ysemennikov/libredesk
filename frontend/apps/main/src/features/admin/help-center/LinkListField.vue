<template>
  <div class="space-y-2">
    <Label class="block">{{ label }}</Label>
    <div v-for="(field, index) in fields" :key="field.key" class="flex items-start gap-2">
      <slot name="leading" :index="index">
        <FormField v-slot="{ componentField }" :name="`${name}[${index}].label`">
          <FormItem class="flex-1">
            <FormControl>
              <Input type="text" :placeholder="t(labelMessage, { count: 1 })" v-bind="componentField" />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
      </slot>
      <FormField v-slot="{ componentField }" :name="`${name}[${index}].url`">
        <FormItem class="flex-1">
          <FormControl>
            <Input type="text" :placeholder="t(urlMessage, { count: 1 })" v-bind="componentField" />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        :aria-label="t({ message: 'Remove' })"
        @click="remove(index)"
      >
        <X class="w-4 h-4" />
      </Button>
    </div>
    <Button type="button" variant="outline" size="sm" @click="push({ ...newItem })">
      {{ t({ message: 'Add' }) }}
    </Button>
  </div>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/vue'
import { useFieldArray } from 'vee-validate'
import { X } from 'lucide-vue-next'
import { Label } from '@shared-ui/components/ui/label'
import { Input } from '@shared-ui/components/ui/input'
import { Button } from '@shared-ui/components/ui/button'
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage
} from '@shared-ui/components/ui/form/index.js'

const labelMessage = msg({ message: '{count, plural, one {Label} other {Labels}}' })
const urlMessage = msg({ message: '{count, plural, one {URL} other {URLs}}' })

const props = defineProps({
  name: { type: String, required: true },
  label: { type: String, required: true },
  newItem: { type: Object, default: () => ({ label: '', url: '' }) }
})

const { t } = useLingui()
const { fields, push, remove } = useFieldArray(props.name)
</script>
