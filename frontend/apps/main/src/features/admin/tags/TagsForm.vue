<template>
    <form>
        <FormField v-slot="{ componentField }" name="name">
            <FormItem>
                <FormLabel>{{t(nameMessage, { count: 1 })}}</FormLabel>
                <FormControl>
                    <Input type="text" placeholder="billing" v-bind="componentField" />
                </FormControl>
                <FormDescription></FormDescription>
                <FormMessage />
            </FormItem>
        </FormField>
        <!-- Form submit button slot -->
        <slot name="footer" ></slot>
    </form>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/vue'
import {
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from '@shared-ui/components/ui/form'
import { Input } from '@shared-ui/components/ui/input'

const { t } = useLingui()
const nameMessage = msg({ message: '{count, plural, one {Name} other {Names}}' })

</script>
