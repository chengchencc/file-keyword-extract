<script setup lang="ts">
import type { ExtractionResult } from '@/types'
import FieldConsensus from './FieldConsensus.vue'

defineProps<{ result: ExtractionResult }>()

function confidenceClass(score: number): string {
  if (score >= 0.9) return 'conf-high'
  if (score >= 0.6) return 'conf-mid'
  return 'conf-low'
}

function bboxStr(bbox: [[number, number], [number, number], [number, number], [number, number]]): string {
  const xs = bbox.map(p => p[0])
  const ys = bbox.map(p => p[1])
  return `(${Math.min(...xs)},${Math.min(...ys)}) ${Math.max(...xs) - Math.min(...xs)}×${Math.max(...ys) - Math.min(...ys)}`
}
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

    <details v-if="result.mode === 'ocr' && result.ocr_result?.length" class="ocr-section">
      <summary>OCR 识别结果（{{ result.ocr_result.length }} 项）</summary>
      <table class="ocr-table">
        <thead>
          <tr>
            <th class="col-text">文本</th>
            <th class="col-conf">置信度</th>
            <th class="col-bbox">位置</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(block, i) in result.ocr_result" :key="i">
            <td class="col-text">{{ block.text || '(空)' }}</td>
            <td class="col-conf">
              <span class="conf-bar" :class="confidenceClass(block.confidence)">
                {{ (block.confidence * 100).toFixed(1) }}%
              </span>
            </td>
            <td class="col-bbox">{{ bboxStr(block.bbox) }}</td>
          </tr>
        </tbody>
      </table>
    </details>

    <details class="raw-section">
      <summary>原始返回数据</summary>
      <pre>{{ JSON.stringify(result.raw, null, 2) }}</pre>
    </details>
  </div>
</template>

<style scoped>
.result-meta { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
.fields-section { margin-bottom: 16px; }

.ocr-section { margin-top: 16px; margin-bottom: 16px; font-size: 13px; }
.ocr-section summary { cursor: pointer; color: var(--text-muted); margin-bottom: 8px; font-weight: 600; }

.ocr-table { width: 100%; border-collapse: collapse; background: #fafafa; border-radius: var(--radius); overflow: hidden; font-size: 12px; }
.ocr-table th { text-align: left; padding: 8px 10px; background: #eee; font-weight: 600; border-bottom: 1px solid #ddd; }
.ocr-table td { padding: 6px 10px; border-bottom: 1px solid #eee; vertical-align: middle; }
.ocr-table tbody tr:hover { background: #f0f4ff; }
.col-text { min-width: 120px; word-break: break-all; }
.col-conf { width: 80px; }
.col-bbox { width: 140px; font-family: monospace; color: #666; font-size: 11px; }

.conf-bar { display: inline-block; padding: 2px 6px; border-radius: 3px; font-weight: 600; font-size: 11px; }
.conf-high { background: #e6f7e6; color: #1a7d1a; }
.conf-mid { background: #fff3e0; color: #b8860b; }
.conf-low { background: #ffe6e6; color: #cc0000; }

.raw-section { margin-top: 16px; font-size: 13px; }
.raw-section summary { cursor: pointer; color: var(--text-muted); margin-bottom: 8px; }
.raw-section pre { background: #f5f5f5; padding: 12px; border-radius: var(--radius); overflow-x: auto; font-size: 12px; max-height: 400px; overflow-y: auto; }
</style>
