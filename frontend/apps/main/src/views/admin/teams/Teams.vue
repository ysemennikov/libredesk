<template>
  <AdminSplitLayout>
    <template #content>
      <router-view></router-view>
    </template>

    <template #help>
      <p>{{ t({ message: 'Configure team settings including working hours and SLA policies.' }) }}</p>
      <p>{{ t({ message: 'Manage agent auto-assignment limits and more.' }) }}</p>
    </template>
  </AdminSplitLayout>
</template>

<script setup>
import { useLingui } from '@lingui/vue'
import AdminSplitLayout from '@/layouts/admin/AdminSplitLayout.vue'

const { t } = useLingui()

</script>
