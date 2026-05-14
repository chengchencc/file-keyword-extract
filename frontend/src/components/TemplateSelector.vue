<script setup lang="ts">
import type { Template } from '@/types'

defineProps<{ templates: Template[]; selectedId: string | null }>()
const emit = defineEmits<{ select: [id: string | null] }>()
</script>

<template>
  <div class="card">
    <div class="card-title">选择提取模板</div>
    <div class="template-grid">
      <button
        class="template-btn"
        :class="{ active: selectedId === null }"
        @click="emit('select', null)"
      >
        自定义字段
      </button>
      <button
        v-for="tpl in templates"
        :key="tpl.id"
        class="template-btn"
        :class="{ active: selectedId === tpl.id }"
        @click="emit('select', tpl.id)"
      >
        {{ tpl.name }}
        <span class="text-muted">{{ tpl.fields.length }} 个字段</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.template-grid { display: flex; gap: 8px; flex-wrap: wrap; }
.template-btn {
  padding: 10px 16px; border: 1px solid var(--border); border-radius: var(--radius);
  background: #fff; cursor: pointer; font-size: 14px; text-align: left;
  display: flex; flex-direction: column; gap: 2px;
}
.template-btn:hover { border-color: var(--primary); }
.template-btn.active { border-color: var(--primary); background: var(--primary-light); color: var(--primary); }
</style>
