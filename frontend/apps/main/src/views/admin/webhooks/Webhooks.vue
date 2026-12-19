<template>
  <AdminSplitLayout>
    <template #content>
      <router-view />
    </template>

    <template #help>
      <p>{{ t({ message: 'Configure webhooks to receive real-time notifications when events occur in your desk.' }) }}</p>
      <a
        href="https://docs.libredesk.io/configuration/webhooks"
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
