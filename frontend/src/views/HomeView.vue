<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import FileUpload from '@/components/FileUpload.vue'
import TemplateSelector from '@/components/TemplateSelector.vue'
import SchemaEditor from '@/components/SchemaEditor.vue'
import PreprocessPreview from '@/components/PreprocessPreview.vue'
import ExtractResult from '@/components/ExtractResult.vue'
import { useFileUpload } from '@/composables/useFileUpload'
import { usePreprocess } from '@/composables/usePreprocess'
import { useExtract } from '@/composables/useExtract'
import { useTemplates } from '@/composables/useTemplates'
import { api } from '@/api/client'
import type { FieldDef, ModelInfo } from '@/types'

// ── Composables ──
const {
  fileInfo,
  uploading,
  error: uploadError,
  previewUrl,
  upload,
  reset: resetUpload,
} = useFileUpload()

const {
  options: preprocessOptions,
  processing: preprocessProcessing,
  processedPreviewUrl,
  run: runPreprocess,
} = usePreprocess()

const {
  result: extractResult,
  extracting,
  error: extractError,
  extract,
  reset: resetExtract,
} = useExtract()

const {
  templates,
  fetchTemplates,
  createTemplate,
  deleteTemplate,
} = useTemplates()

// ── State ──
const selectedTemplateId = ref<string | null>(null)
const customFields = ref<FieldDef[]>([])
const mode = ref<'vision' | 'ocr'>('vision')
const selectedModels = ref<string[]>(['claude'])
const availableModels = ref<ModelInfo[]>([])

// Step tracking
const step = ref<'upload' | 'configure' | 'result'>('upload')

// ── Computed ──
const currentFields = computed<FieldDef[]>(() => {
  if (selectedTemplateId.value) {
    const tpl = templates.value.find(t => t.id === selectedTemplateId.value)
    return tpl?.fields ?? []
  }
  return customFields.value
})

// ── Actions ──
async function onFileSelect(file: File) {
  await upload(file)
  step.value = 'configure'
}

async function handlePreprocess() {
  if (!fileInfo.value) return
  await runPreprocess(fileInfo.value.id)
}

function onPreprocessToggle(key: string, value: boolean) {
  ;(preprocessOptions as any)[key] = value
  if (key === 'enabled' && !value) {
    preprocessOptions.correct_skew = preprocessOptions.correct_skew // no-op for reactivity
  }
}

async function runExtraction() {
  if (!fileInfo.value) return
  resetExtract()

  await extract({
    file_id: fileInfo.value.id,
    template_id: selectedTemplateId.value ?? undefined,
    custom_fields: selectedTemplateId.value ? undefined : customFields.value,
    mode: mode.value,
    models: selectedModels.value,
    preprocess: { ...preprocessOptions },
  })
  step.value = 'result'
}

function resetAll() {
  resetUpload()
  resetExtract()
  selectedTemplateId.value = null
  customFields.value = []
  step.value = 'upload'
}

// ── Init ──
onMounted(async () => {
  fetchTemplates()
  availableModels.value = await api.listModels()
  if (availableModels.value.length > 0) {
    selectedModels.value = [availableModels.value[0].name]
  }
})
</script>

<template>
  <div>
    <!-- Step 1: Upload -->
    <div v-if="step === 'upload'" class="card">
      <div class="card-title">上传影像文件</div>
      <FileUpload @select="onFileSelect" />
      <div v-if="uploadError" class="error-msg">{{ uploadError }}</div>
    </div>

    <!-- Step 2: Configure -->
    <template v-if="step === 'configure'">
      <div class="card">
        <div class="card-title">已上传文件</div>
        <div class="flex-row">
          <span>{{ fileInfo?.original_name }}</span>
          <span class="text-muted">{{ ((fileInfo?.size_bytes ?? 0) / 1024).toFixed(1) }} KB</span>
          <button class="btn btn-outline btn-sm" @click="resetAll">重新选择</button>
        </div>
      </div>

      <PreprocessPreview
        :options="preprocessOptions"
        :original-url="previewUrl"
        :processed-url="processedPreviewUrl"
        :processing="preprocessProcessing"
        @toggle="(k, v) => (preprocessOptions as any)[k] = v"
      />

      <div v-if="previewUrl" class="card" style="text-align: center;">
        <button
          class="btn btn-outline"
          :disabled="preprocessProcessing"
          @click="handlePreprocess"
        >
          {{ preprocessProcessing ? '处理中...' : '执行预处理' }}
        </button>
      </div>

      <TemplateSelector
        :templates="templates"
        :selected-id="selectedTemplateId"
        @select="id => selectedTemplateId = id"
      />

      <div v-if="selectedTemplateId === null" class="card">
        <div class="card-title">自定义提取字段</div>
        <SchemaEditor :fields="customFields" @update="f => customFields = f" />
      </div>

      <div class="card">
        <div class="card-title">识别配置</div>
        <div class="form-group">
          <label>识别模式</label>
          <div class="flex-row">
            <label class="radio-label">
              <input type="radio" v-model="mode" value="vision" />
              直接视觉识别
            </label>
            <label class="radio-label">
              <input type="radio" v-model="mode" value="ocr" />
              OCR + LLM 两步法
            </label>
          </div>
        </div>
        <div class="form-group">
          <label>参与模型</label>
          <div class="flex-row">
            <label v-for="m in availableModels" :key="m.name" class="checkbox-label">
              <input type="checkbox" :value="m.name" v-model="selectedModels" />
              {{ m.name }}
              <span class="text-muted">({{ m.provider }})</span>
            </label>
          </div>
        </div>
      </div>

      <div style="text-align: center; margin-bottom: 16px;">
        <button
          class="btn btn-primary"
          :disabled="currentFields.length === 0 || selectedModels.length === 0 || extracting"
          @click="runExtraction"
        >
          {{ extracting ? '提取中...' : '开始提取' }}
        </button>
      </div>
    </template>

    <!-- Step 3: Result -->
    <template v-if="step === 'result'">
      <div class="flex-row" style="margin-bottom: 16px;">
        <button class="btn btn-outline btn-sm" @click="step = 'configure'">← 返回配置</button>
        <button class="btn btn-outline btn-sm" @click="resetAll">开始新任务</button>
      </div>
      <div v-if="extractError" class="card" style="color: var(--danger);">{{ extractError }}</div>
      <ExtractResult v-if="extractResult" :result="extractResult" />
    </template>
  </div>
</template>

<style scoped>
.error-msg { color: var(--danger); margin-top: 8px; font-size: 14px; }
.radio-label, .checkbox-label { display: flex; align-items: center; gap: 4px; font-size: 14px; cursor: pointer; }
</style>
