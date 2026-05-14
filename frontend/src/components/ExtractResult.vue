<script setup lang="ts">
import type { ExtractionResult } from '@/types'
import FieldConsensus from './FieldConsensus.vue'

defineProps<{ result: ExtractionResult }>()
</script>

<template>
  <div class="card">
    <div class="card-title">提取结果</div>

    <div class="result-meta">
      <span class="badge badge-info">模式: {{ result.mode === 'vision' ? '视觉识别' : 'OCR+LLM' }}</span>
      <span class="badge badge-info" v-for="m in result.models_used" :key="m">{{ m }}</span>
    </div>

    <div class="fields-section">
      <FieldConsensus
        v-for="field in result.resolved.fields"
        :key="field.key"
        :field="field"
      />
    </div>

    <details class="raw-section">
      <summary>原始返回数据</summary>
      <pre>{{ JSON.stringify(result.raw, null, 2) }}</pre>
    </details>
  </div>
</template>

<style scoped>
.result-meta { display: flex; gap: 8px; margin-bottom: 16px; }
.fields-section { margin-bottom: 16px; }
.raw-section { margin-top: 16px; font-size: 13px; }
.raw-section summary { cursor: pointer; color: var(--text-muted); margin-bottom: 8px; }
.raw-section pre { background: #f5f5f5; padding: 12px; border-radius: var(--radius); overflow-x: auto; font-size: 12px; max-height: 400px; overflow-y: auto; }
</style>
