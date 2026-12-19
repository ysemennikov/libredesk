<template>
  <form novalidate class="webhook-form space-y-6 w-full">
    <FormField name="is_active" v-slot="{ value, handleChange }" v-if="!isNewForm">
      <FormItem>
        <FormControl>
          <div class="flex items-center space-x-2">
            <Checkbox
              :aria-label="t({ message: 'Active' })"
              :checked="value"
              @update:checked="handleChange"
            />
            <Label>{{ t({ message: 'Active' }) }}</Label>
          </div>
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormGrid class="webhook-settings-grid">
      <FormField v-slot="{ componentField }" name="name">
        <FormItem>
          <FormLabel>{{ t(nameMessage, { count: 1 }) }}</FormLabel>
          <FormControl>
            <Input type="text" placeholder="My Webhook" v-bind="componentField" />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <FormField v-slot="{ componentField }" name="url">
        <FormItem>
          <FormLabel>{{ t(urlMessage, { count: 1 }) }}</FormLabel>
          <FormControl>
            <Input type="url" placeholder="https://your-app.com/webhook" v-bind="componentField" />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>
    </FormGrid>

    <FormField name="events" v-slot="{ componentField, handleChange }">
      <FormItem>
        <FormLabel>{{ t(eventMessage, { count: 2 }) }}</FormLabel>
        <FormDescription>
          {{ t({ message: 'Select the events you want to subscribe to.' }) }}
        </FormDescription>
        <FormControl>
          <div class="space-y-6">
            <div
              v-for="group in webhookEvents"
              :key="group.name"
              class="rounded-md border border-border bg-card"
            >
              <div class="border-b border-border bg-muted/30 px-5 py-3">
                <h4 class="ui-subheading">{{ group.name }}</h4>
              </div>
              <div class="p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div
                  v-for="event in group.events"
                  :key="event.value"
                  class="flex items-start space-x-3"
                >
                  <Checkbox
                    :id="`${eventId}-${event.value}`"
                    :checked="componentField.modelValue?.includes(event.value)"
                    @update:checked="
                      (checked) =>
                        handleEventChange(
                          checked,
                          event.value,
                          handleChange,
                          componentField.modelValue
                        )
                    "
                  />
                  <Label
                    :for="`${eventId}-${event.value}`"
                    class="font-normal text-sm cursor-pointer"
                    >{{ event.label }}</Label
                  >
                </div>
              </div>
            </div>
          </div>
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormGrid class="webhook-settings-grid">
      <FormField v-slot="{ componentField }" name="secret">
        <FormItem>
          <FormLabel>{{ t(secretMessage, { count: 1 }) }}</FormLabel>
          <FormControl>
            <Input type="password" v-bind="componentField" />
          </FormControl>
          <FormDescription>{{ t({ message: 'Optional secret key for webhook signature verification.' }) }}</FormDescription>
          <FormMessage />
        </FormItem>
      </FormField>
    </FormGrid>

    <!-- Form submit button slot -->
    <slot name="footer"></slot>
  </form>
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { useId } from 'vue'
import { Label } from '@shared-ui/components/ui/label'
import FormGrid from '@shared-ui/components/FormGrid.vue'
import { ref } from 'vue'
import { Checkbox } from '@shared-ui/components/ui/checkbox'
import { useLingui } from '@lingui/vue'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription
} from '@shared-ui/components/ui/form'
import { Input } from '@shared-ui/components/ui/input'

const nameMessage = msg({ message: '{count, plural, one {Name} other {Names}}' })
const urlMessage = msg({ message: '{count, plural, one {URL} other {URLs}}' })
const eventMessage = msg({ message: '{count, plural, one {Event} other {Events}}' })
const secretMessage = msg({ message: '{count, plural, one {Secret} other {Secrets}}' })

defineProps({
  form: {
    type: Object,
    required: true
  },
  isNewForm: {
    type: Boolean
  }
})

const i18n = useLingui()
const { t } = i18n
const eventId = useId()

const webhookEvents = ref([
  {
    name: i18n._(msg({ message: '{count, plural, one {Conversation} other {Conversations}}' }), { count: 1 }),
    events: [
      {
        value: 'conversation.created',
        label: i18n._(msg({ message: 'Conversation created' }))
      },
      {
        value: 'conversation.status_changed',
        label: i18n._(msg({ message: 'Conversation status changed' }))
      },
      {
        value: 'conversation.priority_changed',
        label: i18n._(msg({ message: 'Conversation priority changed' }))
      },
      {
        value: 'conversation.tags_changed',
        label: i18n._(msg({ message: 'Conversation tags changed' }))
      },
      {
        value: 'conversation.attributes_changed',
        label: i18n._(msg({ message: 'Conversation custom attributes changed' }))
      },
      {
        value: 'conversation.assigned',
        label: i18n._(msg({ message: 'Conversation assigned' }))
      },
      {
        value: 'conversation.team_assigned',
        label: i18n._(msg({ message: 'Conversation assigned to a team' }))
      },
      {
        value: 'conversation.team_unassigned',
        label: i18n._(msg({ message: 'Conversation unassigned from a team' }))
      },
      {
        value: 'conversation.unassigned',
        label: i18n._(msg({ message: 'Conversation unassigned' }))
      },
      {
        value: 'csat.submitted',
        label: i18n._(msg({ message: 'CSAT submitted' }))
      },
      {
        value: 'ai.handed_off',
        label: i18n._(msg({ message: 'AI handed off to a human' }))
      }
    ]
  },
  {
    name: i18n._(msg({ message: '{count, plural, one {Message} other {Messages}}' }), { count: 1 }),
    events: [
      {
        value: 'message.created',
        label: i18n._(msg({ message: 'Message created' }))
      },
      {
        value: 'message.updated',
        label: i18n._(msg({ message: 'Message updated' }))
      },
      {
        value: 'message.deleted',
        label: i18n._(msg({ message: 'Private note deleted' }))
      }
    ]
  },
  {
    name: i18n._(msg({ message: '{count, plural, one {Contact} other {Contacts}}' }), { count: 1 }),
    events: [
      {
        value: 'contact.created',
        label: i18n._(msg({ message: 'Contact created' }))
      },
      {
        value: 'contact.updated',
        label: i18n._(msg({ message: 'Contact updated' }))
      },
      {
        value: 'contact.attributes_changed',
        label: i18n._(msg({ message: 'Contact custom attributes changed' }))
      },
      {
        value: 'contact.deleted',
        label: i18n._(msg({ message: 'Contact deleted' }))
      },
      {
        value: 'contact.blocked',
        label: i18n._(msg({ message: 'Contact blocked or unblocked' }))
      }
    ]
  },
  {
    name: i18n._(msg({ message: '{count, plural, one {SLA} other {SLAs}}' }), { count: 1 }),
    events: [
      {
        value: 'sla.applied',
        label: i18n._(msg({ message: 'SLA applied' }))
      },
      {
        value: 'sla.breached',
        label: i18n._(msg({ message: 'SLA breached' }))
      }
    ]
  }
])

// If checked add event to the list, if unchecked remove it and call handleChange
const handleEventChange = (checked, eventName, handleChange, currentEvents) => {
  const events = currentEvents || []
  handleChange(checked ? [...events, eventName] : events.filter((e) => e !== eventName))
}
</script>

<style scoped>
.webhook-form {
  container-type: inline-size;
}

.webhook-settings-grid.form-grid {
  grid-template-columns: minmax(0, 1fr);
}

@container (min-width: 32rem) {
  .webhook-settings-grid.form-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
