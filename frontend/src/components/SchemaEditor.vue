<script setup lang="ts">
import type { FieldDef } from '@/types'

const props = defineProps<{ fields: FieldDef[]; readonly?: boolean }>()
const emit = defineEmits<{ update: [fields: FieldDef[]] }>()

const fieldTypes: { value: string; label: string }[] = [
  { value: 'string', label: '文本' },
  { value: 'number', label: '数字' },
  { value: 'date', label: '日期' },
  { value: 'boolean', label: '布尔' },
]

function addField() {
  const newFields = [...props.fields, { key: '', label: '', type: 'string' as const, description: '' }]
  emit('update', newFields)
}

function removeField(index: number) {
  const newFields = props.fields.filter((_, i) => i !== index)
  emit('update', newFields)
}

function updateField(index: number, patch: Partial<FieldDef>) {
  const newFields = props.fields.map((f, i) => (i === index ? { ...f, ...patch } : f))
  if (patch.label && !patch.key) {
    // Auto-generate key from label (pinyin-like)
    const key = patch.label.toLowerCase().replace(/\s+/g, '_')
    newFields[index]!.key = key
  }
  emit('update', newFields)
}
</script>

<template>
  <div>
    <div v-if="fields.length === 0" class="text-muted" style="padding: 24px 0; text-align: center;">
      尚未添加字段，点击下方按钮添加
    </div>

    <div v-for="(field, i) in fields" :key="i" class="field-row">
      <input v-model="field.key" placeholder="字段 key" class="field-input" :readonly="readonly" @input="updateField(i, { key: ($event.target as HTMLInputElement).value })" />
      <input v-model="field.label" placeholder="字段名称" class="field-input" :readonly="readonly" @input="updateField(i, { label: ($event.target as HTMLInputElement).value })" />
      <select v-model="field.type" class="field-input field-select" :disabled="readonly" @change="updateField(i, { type: ($event.target as HTMLSelectElement).value as any })">
        <option v-for="t in fieldTypes" :key="t.value" :value="t.value">{{ t.label }}</option>
      </select>
      <button v-if="!readonly" class="btn btn-outline btn-sm" @click="removeField(i)">删除</button>
    </div>

    <button v-if="!readonly" class="btn btn-outline btn-sm" @click="addField" style="margin-top: 8px;">+ 添加字段</button>
  </div>
</template>

<style scoped>
.field-row { display: flex; gap: 8px; margin-bottom: 8px; align-items: center; }
.field-input { flex: 1; padding: 6px 10px; border: 1px solid var(--border); border-radius: var(--radius); font-size: 14px; }
.field-select { flex: 0 0 80px; }
</style>
