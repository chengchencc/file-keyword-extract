<script setup lang="ts">
import type { PreprocessOptions } from '@/types'

const props = defineProps<{
  options: PreprocessOptions
  originalUrl: string | null
  processedUrl: string | null
  processing: boolean
}>()

const emit = defineEmits<{ toggle: [key: string, value: boolean] }>()

function toggle(key: string) {
  emit('toggle', key, !(props.options as any)[key])
}
</script>

<template>
  <div class="card">
    <div class="card-title">图像预处理</div>

    <div class="preprocess-options">
      <label class="toggle-row">
        <input type="checkbox" :checked="options.enabled" @change="toggle('enabled')" />
        <span>启用预处理</span>
      </label>
      <template v-if="options.enabled">
        <label class="toggle-row sub">
          <input type="checkbox" :checked="options.detect_document" @change="toggle('detect_document')" />
          <span>文档检测与裁切</span>
        </label>
        <label class="toggle-row sub">
          <input type="checkbox" :checked="options.correct_skew" @change="toggle('correct_skew')" />
          <span>倾斜矫正</span>
        </label>
        <label class="toggle-row sub">
          <input type="checkbox" :checked="options.enhance_contrast" @change="toggle('enhance_contrast')" />
          <span>对比度增强</span>
        </label>
      </template>
    </div>

    <div v-if="originalUrl && processedUrl" class="preview-compare">
      <div class="preview-item">
        <div class="preview-label">原始图片</div>
        <img :src="originalUrl" alt="original" />
      </div>
      <div class="preview-item">
        <div class="preview-label">处理后</div>
        <img v-if="!processing" :src="processedUrl" :key="processedUrl" alt="processed" />
        <div v-else class="preview-loading">处理中...</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.toggle-row { display: flex; align-items: center; gap: 8px; font-size: 14px; cursor: pointer; margin-bottom: 6px; }
.toggle-row.sub { margin-left: 24px; }
.preview-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 16px; }
.preview-item { border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.preview-label { font-size: 12px; color: var(--text-muted); padding: 6px 10px; background: #f3f4f6; }
.preview-item img { width: 100%; display: block; max-height: 300px; object-fit: contain; }
.preview-loading { height: 200px; display: flex; align-items: center; justify-content: center; color: var(--text-muted); }
</style>
