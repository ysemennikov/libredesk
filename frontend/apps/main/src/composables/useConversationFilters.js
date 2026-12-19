import { defineMessage as msg } from '@lingui/core/macro'


import { computed } from 'vue'
import { useConversationStore } from '@/stores/conversation'
import { useInboxStore } from '@/stores/inbox'
import { useSlaStore } from '@/stores/sla'
import { useCustomAttributeStore } from '@/stores/customAttributes'
import { FIELD_TYPE, FIELD_OPERATORS } from '@/constants/filterConfig'
import { countryOptions } from '@shared-ui/constants/countries.js'
import { useLingui } from '@lingui/vue'

export function useConversationFilters () {
    const cStore = useConversationStore()
    const iStore = useInboxStore()
    const slaStore = useSlaStore()
    const customAttributeStore = useCustomAttributeStore()
    const i18n = useLingui()

    const customAttributeDataTypeToFieldType = {
        'text': FIELD_TYPE.TEXT,
        'number': FIELD_TYPE.NUMBER,
        'checkbox': FIELD_TYPE.BOOLEAN,
        'date': FIELD_TYPE.DATE,
        'link': FIELD_TYPE.TEXT,
        'list': FIELD_TYPE.SELECT,
    }

    const customAttributeDataTypeToFieldOperators = {
        'text': FIELD_OPERATORS.TEXT_AUTOMATION,
        'number': FIELD_OPERATORS.NUMBER,
        'checkbox': FIELD_OPERATORS.BOOLEAN,
        'date': FIELD_OPERATORS.DATE_AUTOMATION,
        'link': FIELD_OPERATORS.TEXT_AUTOMATION,
        'list': FIELD_OPERATORS.SELECT,
    }

    const conversationsListFilters = computed(() => ({
        status_id: {
            label: i18n._(msg({ message: '{count, plural, one {Status} other {Statuses}}' }), { count: 1 }),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: cStore.statusOptions
        },
        priority_id: {
            label: i18n._(msg({ message: '{count, plural, one {Priority} other {Priorities}}' }), { count: 1 }),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: cStore.priorityOptions
        },
        assigned_team_id: {
            label: i18n._(msg({ message: 'Assign team' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            entity: 'team'
        },
        assigned_user_id: {
            label: i18n._(msg({ message: 'Assign agent' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            entity: 'agent'
        },
        inbox_id: {
            label: i18n._(msg({ message: '{count, plural, one {Inbox} other {Inboxes}}' }), { count: 1 }),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: iStore.options
        },
        tags: {
            label: i18n._(msg({ message: '{count, plural, one {Tag} other {Tags}}' }), { count: 2 }),
            type: FIELD_TYPE.MULTI_SELECT,
            operators: FIELD_OPERATORS.MULTI_SELECT,
            entity: 'tag'
        },
        created_at: {
            label: i18n._(msg({ message: 'Created at' })),
            type: FIELD_TYPE.DATE,
            operators: FIELD_OPERATORS.DATE
        },
        waiting_since: {
            label: i18n._(msg({ message: 'Waiting since' })),
            type: FIELD_TYPE.DATE,
            operators: FIELD_OPERATORS.DATE
        },
        snoozed_until: {
            label: i18n._(msg({ message: 'Snoozed until' })),
            type: FIELD_TYPE.DATE,
            operators: FIELD_OPERATORS.DATE
        },
        last_message_at: {
            label: i18n._(msg({ message: 'Last message at' })),
            type: FIELD_TYPE.DATE,
            operators: FIELD_OPERATORS.DATE
        },
        last_interaction_at: {
            label: i18n._(msg({ message: 'Last interaction at' })),
            type: FIELD_TYPE.DATE,
            operators: FIELD_OPERATORS.DATE
        },
        next_sla_deadline_at: {
            label: i18n._(msg({ message: 'Next SLA deadline' })),
            type: FIELD_TYPE.DATE,
            operators: FIELD_OPERATORS.DATE
        },
        email: {
            label: i18n._(msg({ message: 'Contact email' })),
            type: FIELD_TYPE.TEXT,
            operators: FIELD_OPERATORS.TEXT,
            model: 'users'
        },
        external_user_id: {
            label: i18n._(msg({ message: 'Contact external ID' })),
            type: FIELD_TYPE.TEXT,
            operators: FIELD_OPERATORS.TEXT_EXACT,
            model: 'users'
        },
        last_interaction_sender: {
            label: i18n._(msg({ message: 'Last interaction by' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: [
                { label: i18n._(msg({ message: '{count, plural, one {Contact} other {Contacts}}' }), { count: 1 }), value: 'contact' },
                { label: i18n._(msg({ message: '{count, plural, one {Agent} other {Agents}}' }), { count: 1 }), value: 'agent' }
            ]
        },
        sla_policy_id: {
            label: i18n._(msg({ message: '{count, plural, one {SLA policy} other {SLA policies}}' }), { count: 1 }),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: slaStore.options
        },
        channel: {
            label: i18n._(msg({ message: 'Channel' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: [
                { label: i18n._(msg({ message: '{count, plural, one {Email} other {Emails}}', context: 'Communication channel' }), { count: 1 }), value: 'email' },
                { label: i18n._(msg({ message: 'Live Chat' })), value: 'livechat' }
            ],
            model: 'inboxes'
        }
    }))

    const attributeFilters = (attributes) => Object.fromEntries(attributes.map(attribute => [attribute.key, {
        label: attribute.label,
        type: customAttributeDataTypeToFieldType[attribute.data_type] || FIELD_TYPE.TEXT,
        operators: customAttributeDataTypeToFieldOperators[attribute.data_type] || FIELD_OPERATORS.TEXT,
        allowCaseSensitive: ['text', 'link'].includes(attribute.data_type),
        options: (attribute.values || []).map(value => ({ label: value, value })),
    }]))

    const contactCustomAttributes = computed(() => attributeFilters(customAttributeStore.contactAttributeOptions))
    const conversationCustomAttributes = computed(() => attributeFilters(customAttributeStore.conversationAttributeOptions))

    const baseAutomationFilters = computed(() => ({
        contact_email: {
            label: i18n._(msg({ message: '{count, plural, one {Email} other {Emails}}' }), { count: 1 }),
            type: FIELD_TYPE.TEXT,
            operators: FIELD_OPERATORS.TEXT_AUTOMATION
        },
        content: {
            label: i18n._(msg({ message: '{count, plural, one {Content} other {Contents}}' }), { count: 1 }),
            type: FIELD_TYPE.TEXT,
            operators: FIELD_OPERATORS.TEXT_AUTOMATION,
            allowCaseSensitive: true
        },
        subject: {
            label: i18n._(msg({ message: '{count, plural, one {Subject} other {Subjects}}' }), { count: 1 }),
            type: FIELD_TYPE.TEXT,
            operators: FIELD_OPERATORS.TEXT_AUTOMATION,
            allowCaseSensitive: true
        },
        status: {
            label: i18n._(msg({ message: '{count, plural, one {Status} other {Statuses}}' }), { count: 1 }),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: cStore.statusOptions
        },
        priority: {
            label: i18n._(msg({ message: '{count, plural, one {Priority} other {Priorities}}' }), { count: 1 }),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: cStore.priorityOptions
        },
        assigned_team: {
            label: i18n._(msg({ message: 'Assign team' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            entity: 'team'
        },
        assigned_user: {
            label: i18n._(msg({ message: 'Assign agent' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            entity: 'agent'
        },
        inbox: {
            label: i18n._(msg({ message: '{count, plural, one {Inbox} other {Inboxes}}' }), { count: 1 }),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: iStore.options
        },
        channel: {
            label: i18n._(msg({ message: 'Channel' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: [
                { label: i18n._(msg({ message: '{count, plural, one {Email} other {Emails}}' }), { count: 1 }), value: 'email' },
                { label: i18n._(msg({ message: 'Live Chat' })), value: 'livechat' },
                { label: i18n._(msg({ message: 'WhatsApp' })), value: 'whatsapp' }
            ]
        },
        tags: {
            label: i18n._(msg({ message: '{count, plural, one {Tag} other {Tags}}' }), { count: 2 }),
            type: FIELD_TYPE.MULTI_SELECT,
            operators: FIELD_OPERATORS.MULTI_SELECT,
            entity: 'tag'
        },
        status_category: {
            label: i18n._(msg({ message: 'Status category' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: [
                { label: i18n._(msg({ message: 'Open' })), value: 'open' },
                { label: i18n._(msg({ message: 'Waiting' })), value: 'waiting' },
                { label: i18n._(msg({ message: 'Resolved' })), value: 'resolved' }
            ]
        },
        contact_country: {
            label: i18n._(msg({ message: 'Country' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: countryOptions
        },
        contact_external_id: {
            label: i18n._(msg({ message: 'Contact external ID' })),
            type: FIELD_TYPE.TEXT,
            operators: FIELD_OPERATORS.TEXT_EXACT
        },
        contact_phone: {
            label: i18n._(msg({ message: '{count, plural, one {Phone number} other {Phone numbers}}' }), { count: 1 }),
            type: FIELD_TYPE.TEXT,
            operators: FIELD_OPERATORS.TEXT_AUTOMATION
        },
        contact_type: {
            label: i18n._(msg({ message: 'Contact type' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: [
                { label: i18n._(msg({ message: '{count, plural, one {Contact} other {Contacts}}' }), { count: 1 }), value: 'contact' },
                { label: i18n._(msg({ message: '{count, plural, one {Visitor} other {Visitors}}' }), { count: 1 }), value: 'visitor' }
            ]
        },
        within_business_hours: {
            label: i18n._(msg({ message: 'Within business hours' })),
            type: FIELD_TYPE.BOOLEAN,
            operators: FIELD_OPERATORS.BOOLEAN
        }
    }))

    const newConversationFilters = computed(() => ({
        ...baseAutomationFilters.value,
        to: {
            label: i18n._(msg({ message: '{count, plural, one {To email address} other {To email addresses}}' }), { count: 1 }),
            type: FIELD_TYPE.TEXT,
            operators: FIELD_OPERATORS.TEXT
        },
    }))

    const conversationFilters = computed(() => ({
        ...baseAutomationFilters.value,
        hours_since_created: {
            label: i18n._(msg({ message: 'Time since created' })),
            type: FIELD_TYPE.DURATION,
            operators: FIELD_OPERATORS.NUMBER
        },
        hours_since_first_reply: {
            label: i18n._(msg({ message: 'Time since first reply' })),
            type: FIELD_TYPE.DURATION,
            operators: FIELD_OPERATORS.NUMBER
        },
        hours_since_last_reply: {
            label: i18n._(msg({ message: 'Time since last reply' })),
            type: FIELD_TYPE.DURATION,
            operators: FIELD_OPERATORS.NUMBER
        },
        hours_since_resolved: {
            label: i18n._(msg({ message: 'Time since resolved' })),
            type: FIELD_TYPE.DURATION,
            operators: FIELD_OPERATORS.NUMBER
        },
        hours_since_last_resolved: {
            label: i18n._(msg({ message: 'Time since last resolved' })),
            type: FIELD_TYPE.DURATION,
            operators: FIELD_OPERATORS.NUMBER
        },
        hours_waiting: {
            label: i18n._(msg({ message: 'Time waiting for an agent reply' })),
            type: FIELD_TYPE.DURATION,
            operators: FIELD_OPERATORS.NUMBER_OPTIONAL
        },
        hours_since_last_message: {
            label: i18n._(msg({ message: 'Time since last public message' })),
            type: FIELD_TYPE.DURATION,
            operators: FIELD_OPERATORS.NUMBER_OPTIONAL
        },
        hours_since_last_incoming: {
            label: i18n._(msg({ message: 'Time since last customer message' })),
            type: FIELD_TYPE.DURATION,
            operators: FIELD_OPERATORS.NUMBER_OPTIONAL
        },
        hours_since_last_activity: {
            label: i18n._(msg({ message: 'Time since last activity' })),
            type: FIELD_TYPE.DURATION,
            operators: FIELD_OPERATORS.NUMBER_OPTIONAL
        },
        last_message_sender: {
            label: i18n._(msg({ message: 'Last public message by' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: [
                { label: i18n._(msg({ message: '{count, plural, one {Contact} other {Contacts}}' }), { count: 1 }), value: 'contact' },
                { label: i18n._(msg({ message: '{count, plural, one {Agent} other {Agents}}' }), { count: 1 }), value: 'agent' }
            ]
        },
        sla_policy: {
            label: i18n._(msg({ message: '{count, plural, one {SLA policy} other {SLA policies}}' }), { count: 1 }),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: slaStore.options
        },
        sla_breached: {
            label: i18n._(msg({ message: 'SLA breached' })),
            type: FIELD_TYPE.BOOLEAN,
            operators: FIELD_OPERATORS.BOOLEAN
        },
        hours_until_sla_deadline: {
            label: i18n._(msg({ message: 'Time until next SLA deadline' })),
            type: FIELD_TYPE.DURATION,
            operators: FIELD_OPERATORS.NUMBER_OPTIONAL
        },
        csat_rating: {
            label: i18n._(msg({ message: 'CSAT rating' })),
            type: FIELD_TYPE.NUMBER,
            operators: FIELD_OPERATORS.NUMBER_OPTIONAL
        },
        csat_feedback: {
            label: i18n._(msg({ message: 'CSAT feedback' })),
            type: FIELD_TYPE.TEXT,
            operators: FIELD_OPERATORS.TEXT_AUTOMATION,
            allowCaseSensitive: true
        },
        previous_status: {
            label: i18n._(msg({ message: 'Previous status' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: cStore.statusOptions
        },
        previous_priority: {
            label: i18n._(msg({ message: 'Previous priority' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: cStore.priorityOptions
        },
        previous_assigned_user: {
            label: i18n._(msg({ message: 'Previous assigned user' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            entity: 'agent'
        },
        previous_assigned_team: {
            label: i18n._(msg({ message: 'Previous assigned team' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            entity: 'team'
        }
    }))

    const conversationActions = computed(() => ({
        assign_team: {
            label: i18n._(msg({ message: 'Assign team' })),
            type: FIELD_TYPE.SELECT,
            entity: 'team'
        },
        assign_user: {
            label: i18n._(msg({ message: 'Assign agent' })),
            type: FIELD_TYPE.SELECT,
            entity: 'agent'
        },
        set_status: {
            label: i18n._(msg({ message: 'Set status' })),
            type: FIELD_TYPE.SELECT,
            options: cStore.statusOptionsNoSnooze
        },
        set_priority: {
            label: i18n._(msg({ message: 'Set priority' })),
            type: FIELD_TYPE.SELECT,
            options: cStore.priorityOptions
        },
        send_private_note: {
            label: i18n._(msg({ message: 'Add private note' })),
            type: FIELD_TYPE.RICHTEXT
        },
        send_reply: {
            label: i18n._(msg({ message: 'Send reply' })),
            type: FIELD_TYPE.RICHTEXT
        },
        send_csat: {
            label: i18n._(msg({ message: 'Send CSAT' })),
        },
        set_sla: {
            label: i18n._(msg({ message: 'Set SLA' })),
            type: FIELD_TYPE.SELECT,
            options: slaStore.options
        },
        add_tags: {
            label: i18n._(msg({ message: 'Add tags' })),
            type: FIELD_TYPE.TAG
        },
        set_tags: {
            label: i18n._(msg({ message: 'Set tags' })),
            type: FIELD_TYPE.TAG
        },
        remove_tags: {
            label: i18n._(msg({ message: 'Remove tags' })),
            type: FIELD_TYPE.TAG
        },
        notify: {
            label: i18n._(msg({ message: 'Notify agents' })),
            type: FIELD_TYPE.RECIPIENTS
        },
        snooze: {
            label: i18n._(msg({ message: 'Snooze' })),
            type: FIELD_TYPE.TEXT
        },
        trigger_webhook: {
            label: i18n._(msg({ message: 'Trigger webhook' })),
            type: FIELD_TYPE.WEBHOOK
        },
        unassign_user: { label: i18n._(msg({ message: 'Unassign agent' })) },
        unassign_team: { label: i18n._(msg({ message: 'Unassign team' })) },
        clear_tags: { label: i18n._(msg({ message: 'Clear tags' })) },
        set_subject: { label: i18n._(msg({ message: 'Set subject' })), type: FIELD_TYPE.TEXT },
        set_contact_custom_attribute: { label: i18n._(msg({ message: 'Set contact custom attribute' })), type: 'custom_attribute', scope: 'contact' },
        remove_contact_custom_attribute: { label: i18n._(msg({ message: 'Remove contact custom attribute' })), type: 'custom_attribute', scope: 'contact', remove: true },
        set_conversation_custom_attribute: { label: i18n._(msg({ message: 'Set conversation custom attribute' })), type: 'custom_attribute', scope: 'conversation' },
        remove_conversation_custom_attribute: { label: i18n._(msg({ message: 'Remove conversation custom attribute' })), type: 'custom_attribute', scope: 'conversation', remove: true }
    }))

    const macroActions = computed(() => ({
        assign_team: {
            label: i18n._(msg({ message: 'Assign team' })),
            type: FIELD_TYPE.SELECT,
            entity: 'team'
        },
        assign_user: {
            label: i18n._(msg({ message: 'Assign agent' })),
            type: FIELD_TYPE.SELECT,
            entity: 'agent'
        },
        set_status: {
            label: i18n._(msg({ message: 'Set status' })),
            type: FIELD_TYPE.SELECT,
            options: cStore.statusOptionsNoSnooze
        },
        set_priority: {
            label: i18n._(msg({ message: 'Set priority' })),
            type: FIELD_TYPE.SELECT,
            options: cStore.priorityOptions
        },
        add_tags: {
            label: i18n._(msg({ message: 'Add tags' })),
            type: FIELD_TYPE.TAG
        },
        set_tags: {
            label: i18n._(msg({ message: 'Set tags' })),
            type: FIELD_TYPE.TAG
        },
        remove_tags: {
            label: i18n._(msg({ message: 'Remove tags' })),
            type: FIELD_TYPE.TAG
        }
    }))


    return {
        conversationsListFilters,
        conversationFilters,
        newConversationFilters,
        conversationActions,
        macroActions,
        contactCustomAttributes,
        conversationCustomAttributes,
    }
}
