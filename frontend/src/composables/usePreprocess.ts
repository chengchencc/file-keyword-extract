import { reactive, ref } from 'vue'
import { api } from '@/api/client'
import type { PreprocessOptions, PreprocessResult } from '@/types'

export function usePreprocess() {
  const options = reactive<PreprocessOptions>({
    enabled: true,
    detect_document: true,
    correct_skew: true,
    enhance_contrast: true,
  })

  const result = ref<PreprocessResult | null>(null)
  const processing = ref(false)
  const processedPreviewUrl = ref<string | null>(null)

  async function run(fileId: string) {
    processing.value = true
    try {
      result.value = await api.preprocessFile(fileId, { ...options })
      processedPreviewUrl.value = `/api/files/${fileId}/preview?type=processed`
    } finally {
      processing.value = false
    }
  }

  return { options, result, processing, processedPreviewUrl, run }
}
