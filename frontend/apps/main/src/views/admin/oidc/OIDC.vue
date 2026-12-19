<template>
  <AdminSplitLayout>
    <template #content>
      <router-view />
    </template>

    <template #help>
      <p>{{ t({ message: 'Configure single sign-on with one or more OpenID Connect providers.' }) }}</p>
      <a
        href="https://docs.libredesk.io/configuration/sso"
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
