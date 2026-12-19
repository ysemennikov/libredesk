<template>
  <AdminSplitLayout>
    <template #content>
      <router-view />
    </template>

    <template #help>
      <p>{{ t({ message: 'Configure SLA policies to set response, resolution and next response time targets.' }) }}</p>
      <p>{{ t({ message: 'SLAs help track team performance and ensure conversations are handled within expected timeframes. Breached SLAs trigger notifications to configured team members.' }) }}</p>
    </template>
  </AdminSplitLayout>
</template>

<script setup>
import { useLingui } from '@lingui/vue'
import AdminSplitLayout from '@/layouts/admin/AdminSplitLayout.vue'

const { t } = useLingui()

</script>
