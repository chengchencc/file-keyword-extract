<script setup lang="ts">
import { ref } from 'vue'
import SchemaEditor from '@/components/SchemaEditor.vue'
import { useTemplates } from '@/composables/useTemplates'
import type { FieldDef } from '@/types'

const templates = useTemplates()

const showForm = ref(false)
const editName = ref('')
const editDesc = ref('')
const editFields = ref<FieldDef[]>([])

function openCreate() {
  editName.value = ''
  editDesc.value = ''
  editFields.value = []
  showForm.value = true
}

async function saveTemplate() {
  if (!editName.value.trim() || editFields.value.length === 0) return
  await templates.createTemplate({
    name: editName.value,
    description: editDesc.value,
    fields: editFields.value,
  })
  showForm.value = false
}
</script>

<template>
  <div>
    <div class="flex-row" style="justify-content: space-between; margin-bottom: 16px;">
      <h2>模板管理</h2>
      <button class="btn btn-primary" @click="openCreate">+ 新建模板</button>
    </div>

    <!-- Create/Edit form -->
    <div v-if="showForm" class="card">
      <div class="card-title">新建模板</div>
      <div class="form-group">
        <label>模板名称</label>
        <input v-model="editName" placeholder="例如: 营业执照" />
      </div>
      <div class="form-group">
        <label>描述</label>
        <input v-model="editDesc" placeholder="模板用途说明" />
      </div>
      <div class="form-group">
        <label>字段定义</label>
        <SchemaEditor :fields="editFields" @update="f => editFields = f" />
      </div>
      <div class="flex-row">
        <button class="btn btn-primary" :disabled="!editName.trim() || editFields.length === 0" @click="saveTemplate">
          保存模板
        </button>
        <button class="btn btn-outline" @click="showForm = false">取消</button>
      </div>
    </div>

    <!-- Template list -->
    <div v-if="templates.templates.value.length === 0 && !showForm" class="card">
      <p class="text-muted" style="text-align: center; padding: 32px;">暂无模板，点击上方按钮创建</p>
    </div>

    <div v-for="tpl in templates.templates.value" :key="tpl.id" class="card template-card">
      <div class="template-card-header">
        <div>
          <h3>{{ tpl.name }}</h3>
          <p class="text-muted">{{ tpl.description }}</p>
        </div>
        <button class="btn btn-danger btn-sm" @click="templates.deleteTemplate(tpl.id)">删除</button>
      </div>
      <div class="template-fields">
        <span v-for="f in tpl.fields" :key="f.key" class="field-tag">
          {{ f.label }} <span class="text-muted">({{ f.type }})</span>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.template-card { margin-bottom: 12px; }
.template-card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.template-card-header h3 { font-size: 16px; }
.template-fields { display: flex; gap: 6px; flex-wrap: wrap; }
.field-tag { padding: 2px 10px; background: #f3f4f6; border-radius: 12px; font-size: 13px; }
</style>
