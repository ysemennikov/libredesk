import { defineMessage as msg } from '@lingui/core/macro'


import { computed } from 'vue'
import { FIELD_TYPE, FIELD_OPERATORS } from '../constants/filterConfig'
import { useLingui } from '@lingui/vue'

export function useActivityLogFilters () {
    const i18n = useLingui()
    const activityLogListFilters = computed(() => ({
        actor_id: {
            label: i18n._(msg({ message: '{count, plural, one {Actor} other {Actors}}' }), { count: 1 }),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            entity: 'agent'
        },
        activity_type: {
            label: i18n._(msg({ message: 'Log entry type' })),
            type: FIELD_TYPE.SELECT,
            operators: FIELD_OPERATORS.SELECT,
            options: [{
                label: i18n._(msg({ message: 'Agent login' })),
                value: 'agent_login'
            }, {
                label: i18n._(msg({ message: 'Agent logout' })),
                value: 'agent_logout'
            }, {
                label: i18n._(msg({ message: 'Agent away' })),
                value: 'agent_away'
            }, {
                label: i18n._(msg({ message: 'Agent away reassigned' })),
                value: 'agent_away_reassigned'
            }, {
                label: i18n._(msg({ message: 'Agent online' })),
                value: 'agent_online'
            }, {
                label: i18n._(msg({ message: 'Agent password set' })),
                value: 'agent_password_set'
            }, {
                label: i18n._(msg({ message: 'Agent role permissions changed' })),
                value: 'agent_role_permissions_changed'
            }, {
                label: i18n._(msg({ message: 'Contact deleted' })),
                value: 'contact_deleted'
            }, {
                label: i18n._(msg({ message: 'Contact data exported' })),
                value: 'contact_data_exported'
            }]
        },
    }))
    return {
        activityLogListFilters
    }
}
