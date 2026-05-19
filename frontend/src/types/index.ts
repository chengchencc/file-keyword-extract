export interface FieldDef {
  key: string
  label: string
  type: 'string' | 'number' | 'date' | 'boolean'
  description: string
}

export interface Template {
  id: string
  name: string
  description: string
  fields: FieldDef[]
  created_at: string
  updated_at: string
}

export interface FileInfo {
  id: string
  original_name: string
  content_type: string
  size_bytes: number
  preview_url: string
}

export interface PreprocessOptions {
  enabled: boolean
  detect_document: boolean
  correct_skew: boolean
  enhance_contrast: boolean
}

export interface PreprocessResult {
  file_id: string
  original_path: string
  processed_path: string
  thumbnail_url: string
  metrics: Record<string, any>
}

export interface ModelFieldResult {
  model: string
  value: any
  similarity: number
}

export interface FieldConsensus {
  key: string
  label: string
  resolved_value: any
  confidence: number
  need_review: boolean
  per_model: ModelFieldResult[]
}

export interface OcrBlock {
  text: string
  bbox: [[number, number], [number, number], [number, number], [number, number]]
  confidence: number
}

export interface ExtractionResult {
  id: string
  file_id: string
  mode: 'vision' | 'ocr'
  models_used: string[]
  resolved: {
    fields: FieldConsensus[]
  }
  raw: Record<string, any>
  ocr_result: OcrBlock[] | null
  created_at: string
}

export interface ModelInfo {
  name: string
  provider: string
  supports_vision: boolean
  available: boolean
}
