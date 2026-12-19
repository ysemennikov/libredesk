<template>
  <MultiSelectComboBox
    v-model="modelValue"
    :items="tagStore.tagOptions"
    :placeholder="t({ message: 'Select tags' })"
    :selected-label="t(tagMessage, { count: 2 })"
    :search="tagStore.searchTagOptions"
  />
</template>

<script setup>
import { defineMessage as msg } from '@lingui/core/macro'
import { onMounted, watch } from 'vue'
import { useLingui } from '@lingui/vue'
import MultiSelectComboBox from '@shared-ui/components/ui/combobox/MultiSelectComboBox.vue'
import { useTagStore } from '@main/stores/tag'

const tagMessage = msg({ message: '{count, plural, one {Tag} other {Tags}}' })

const modelValue = defineModel({ type: Array, default: () => [] })

const { t } = useLingui()
const tagStore = useTagStore()

watch(
  modelValue,
  (ids) => {
    tagStore.ensureTagIDs(ids)
  },
  { immediate: true }
)

onMounted(tagStore.fetchTags)
</script>
