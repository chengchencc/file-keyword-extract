<script setup lang="ts">
import { ref } from 'vue'
import type { FieldConsensus as FieldConsensusType } from '@/types'

defineProps<{ field: FieldConsensusType }>()

const expanded = ref(false)
</script>

<template>
  <div class="field-consensus" :class="{ 'need-review': field.need_review }">
    <div class="field-header" @click="expanded = !expanded">
      <div class="field-info">
        <span class="field-label">{{ field.label }}</span>
        <span class="field-key text-muted">{{ field.key }}</span>
        <span :class="['badge', field.need_review ? 'badge-warning' : 'badge-success']">
          {{ field.need_review ? '需确认' : '已决议' }}
        </span>
      </div>
      <div class="field-value-row">
        <span class="field-value">{{ field.resolved_value ?? '(空)' }}</span>
        <span class="confidence">{{ (field.confidence * 100).toFixed(0) }}%</span>
        <span class="expand-icon">{{ expanded ? '▾' : '▸' }}</span>
      </div>
    </div>

    <div v-if="expanded" class="field-detail">
      <div class="models-header">各模型识别结果:</div>
      <div v-for="m in field.per_model" :key="m.model" class="model-result">
        <span class="model-name">{{ m.model }}</span>
        <span class="model-value">{{ m.value ?? '(空)' }}</span>
        <span class="model-sim">相似度: {{ (m.similarity * 100).toFixed(0) }}%</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.field-consensus {
  border: 1px solid var(--border); border-radius: var(--radius); margin-bottom: 8px; overflow: hidden;
}
.field-consensus.need-review { border-color: var(--warning); }
.field-header {
  display: flex; justify-content: space-between; align-items: center; padding: 12px 16px;
  cursor: pointer; background: #fafafa;
}
.field-info { display: flex; gap: 8px; align-items: center; }
.field-label { font-weight: 600; font-size: 14px; }
.field-key { font-size: 12px; }
.field-value-row { display: flex; gap: 8px; align-items: center; }
.field-value { font-weight: 500; color: var(--primary); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.confidence { font-size: 13px; color: var(--text-muted); }
.expand-icon { color: var(--text-muted); font-size: 12px; }
.field-detail { padding: 12px 16px; border-top: 1px solid var(--border); background: #fff; }
.models-header { font-size: 13px; font-weight: 500; margin-bottom: 8px; color: var(--text-muted); }
.model-result { display: flex; gap: 12px; padding: 4px 0; font-size: 13px; }
.model-name { flex: 0 0 100px; font-weight: 500; }
.model-value { flex: 1; color: var(--text); }
.model-sim { flex: 0 0 100px; color: var(--text-muted); text-align: right; }
</style>
