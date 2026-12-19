<template>
  <form>
    <FormField v-slot="{ componentField }" name="name">
      <FormItem>
        <FormLabel>{{ t(nameMessage, { count: 1 }) }}</FormLabel>
        <FormControl>
          <Input type="text" placeholder="Spam" v-bind="componentField" />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="category">
      <FormItem class="mt-4">
        <FormLabel>{{ t({ message: 'Category' }) }}</FormLabel>
        <FormControl>
          <Select v-bind="componentField">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="open">{{ t({ message: 'Open' }) }}</SelectItem>
                <SelectItem value="waiting">{{ t({ message: 'Waiting' }) }}</SelectItem>
                <SelectItem value="resolved">{{ t({ message: 'Resolved' }) }}</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <slot name="footer"></slot>
  </form>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/vue'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@shared-ui/components/ui/form'
import { Input } from '@shared-ui/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@shared-ui/components/ui/select'

const { t } = useLingui()
const nameMessage = msg({ message: '{count, plural, one {Name} other {Names}}' })

</script>
