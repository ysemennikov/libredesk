<template>
  <AdminSplitLayout>
    <template #content>
      <div class="space-y-6">
        <ProviderForm
          type="completion"
          :title="t({ message: 'Completion' })"
          :description="t({ message: 'The model used to draft replies and power copilot.' })"
          :show-completion-fields="true"
        />
        <ProviderForm
          type="embedding"
          :title="t({ message: 'Embedding' })"
          :description="t({ message: 'The model used to embed articles and snippets for search.' })"
          :show-embedding-fields="true"
        />
      </div>
    </template>

    <template #help>
      <p>{{ t({ message: 'Works with any OpenAI-compatible endpoint.' }) }}</p>
      <a
        href="https://docs.libredesk.io/configuration/ai#providers"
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
import AdminSplitLayout from '@/layouts/admin/AdminSplitLayout.vue'
import ProviderForm from '@/features/admin/ai/ProviderForm.vue'
import { useLingui } from '@lingui/vue'

const { t } = useLingui()

</script>
