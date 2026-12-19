<template>
  <AdminSplitLayout>
    <template #content>
      <router-view />
    </template>

    <template #help>
      <p>{{ t({ message: 'Customize the look and content of outgoing emails to customers and notification emails to your team.' }) }}</p>
      <a
        href="https://docs.libredesk.io/configuration/email-templates"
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
