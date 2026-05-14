import { ref } from 'vue'
import { api } from '@/api/client'
import type { ExtractionResult, FieldDef } from '@/types'

export function useExtract() {
  const result = ref<ExtractionResult | null>(null)
  const extracting = ref(false)
  const error = ref<string | null>(null)

  async function extract(params: {
    file_id: string
    template_id?: string
    custom_fields?: FieldDef[]
    mode: 'vision' | 'ocr'
    models: string[]
    preprocess: any
  }) {
    extracting.value = true
    error.value = null
    try {
      result.value = await api.extract(params)
    } catch (e: any) {
      error.value = e.message
    } finally {
      extracting.value = false
    }
  }

  function reset() {
    result.value = null
    error.value = null
  }

  return { result, extracting, error, extract, reset }
}
