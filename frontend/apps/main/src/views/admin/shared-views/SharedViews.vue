<template>
  <AdminSplitLayout>
    <template #content>
      <router-view></router-view>
    </template>
    <template #help>
      <p>{{ t({ message: 'Create shared views visible to all agents or specific teams.' }) }}</p>
    </template>
  </AdminSplitLayout>
</template>

<script setup>
import { useLingui } from '@lingui/vue'
import AdminSplitLayout from '@/layouts/admin/AdminSplitLayout.vue'

const { t } = useLingui()

</script>
