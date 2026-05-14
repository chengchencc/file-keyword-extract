import { ref, onMounted } from 'vue'
import { api } from '@/api/client'
import type { Template, FieldDef } from '@/types'

export function useTemplates() {
  const templates = ref<Template[]>([])
  const loading = ref(false)

  async function fetchTemplates() {
    loading.value = true
    try {
      templates.value = await api.listTemplates()
    } finally {
      loading.value = false
    }
  }

  async function createTemplate(data: { name: string; description: string; fields: FieldDef[] }) {
    const tpl = await api.createTemplate(data)
    await fetchTemplates()
    return tpl
  }

  async function deleteTemplate(id: string) {
    await api.deleteTemplate(id)
    await fetchTemplates()
  }

  onMounted(fetchTemplates)

  return { templates, loading, fetchTemplates, createTemplate, deleteTemplate }
}
