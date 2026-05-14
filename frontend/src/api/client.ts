import type {
  ExtractionResult,
  FileInfo,
  ModelInfo,
  PreprocessOptions,
  PreprocessResult,
  Template,
} from '@/types'

const BASE = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  uploadFile: async (file: File): Promise<FileInfo> => {
    const form = new FormData()
    form.append('file', file)
    const res = await fetch(`${BASE}/files/upload`, { method: 'POST', body: form })
    if (!res.ok) {
      const e = await res.json().catch(() => ({}))
      throw new Error(e.detail || 'Upload failed')
    }
    return res.json()
  },

  preprocessFile: (fileId: string, options: PreprocessOptions) =>
    request<PreprocessResult>(`/files/${fileId}/preprocess`, {
      method: 'POST',
      body: JSON.stringify(options),
    }),

  extract: (body: Record<string, unknown>) =>
    request<ExtractionResult>('/extract', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  listTemplates: () => request<Template[]>('/templates'),
  getTemplate: (id: string) => request<Template>(`/templates/${id}`),
  createTemplate: (body: Record<string, unknown>) =>
    request<Template>('/templates', { method: 'POST', body: JSON.stringify(body) }),
  deleteTemplate: (id: string) =>
    request<void>(`/templates/${id}`, { method: 'DELETE' }),

  listModels: () => request<ModelInfo[]>('/models'),
}
