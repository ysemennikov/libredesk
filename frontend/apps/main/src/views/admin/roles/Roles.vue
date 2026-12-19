<template>
  <AdminSplitLayout>
    <template #content>
      <router-view></router-view>
    </template>

    <template #help>
      <p>{{ t({ message: 'Manage roles and their permissions for fine-grained control over your support desk.' }) }}</p>
      <a
        href="https://docs.libredesk.io/roles/overview"
        target="_blank"
        rel="noopener noreferrer"
        class="link-style"
      >
        {{ t({ message: 'Learn more' }) }}
      </a>
    </template>
  </AdminSplitLayout>
</template>

<script setup>
import { useLingui } from '@lingui/vue'
import AdminSplitLayout from '@/layouts/admin/AdminSplitLayout.vue'

const { t } = useLingui()

</script>
