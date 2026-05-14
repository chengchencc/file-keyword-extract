import { ref } from 'vue'
import { api } from '@/api/client'
import type { FileInfo } from '@/types'

export function useFileUpload() {
  const file = ref<File | null>(null)
  const fileInfo = ref<FileInfo | null>(null)
  const uploading = ref(false)
  const error = ref<string | null>(null)
  const previewUrl = ref<string | null>(null)

  async function upload(f: File) {
    file.value = f
    uploading.value = true
    error.value = null
    try {
      const info = await api.uploadFile(f)
      fileInfo.value = info
      previewUrl.value = `/api/files/${info.id}/preview?type=original`
    } catch (e: any) {
      error.value = e.message
    } finally {
      uploading.value = false
    }
  }

  function reset() {
    file.value = null
    fileInfo.value = null
    error.value = null
    previewUrl.value = null
  }

  return { file, fileInfo, uploading, error, previewUrl, upload, reset }
}
