<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ select: [file: File] }>()

const dragging = ref(false)

function onDragOver(e: DragEvent) { e.preventDefault(); dragging.value = true }
function onDragLeave() { dragging.value = false }
function onDrop(e: DragEvent) {
  e.preventDefault()
  dragging.value = false
  const f = e.dataTransfer?.files?.[0]
  if (f) emit('select', f)
}
function onFileInput(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) emit('select', f)
}
</script>

<template>
  <div
    class="upload-zone"
    :class="{ dragging }"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <input type="file" accept=".jpg,.jpeg,.png,.gif,.webp,.pdf" @change="onFileInput" class="file-input" id="file-input" />
    <label for="file-input" class="upload-label">
      <span class="upload-icon">+</span>
      <span>拖拽文件到此处 或 <span class="browse-link">点击浏览</span></span>
      <span class="text-muted">支持 JPG / PNG / GIF / WEBP / PDF (最大 20MB)</span>
    </label>
  </div>
</template>

<style scoped>
.upload-zone {
  border: 2px dashed var(--border); border-radius: var(--radius); padding: 48px; text-align: center;
  transition: border-color 0.2s, background 0.2s; cursor: pointer;
}
.upload-zone.dragging { border-color: var(--primary); background: var(--primary-light); }
.file-input { display: none; }
.upload-label { cursor: pointer; display: flex; flex-direction: column; gap: 8px; align-items: center; }
.upload-icon { font-size: 32px; color: var(--text-muted); }
.browse-link { color: var(--primary); text-decoration: underline; }
</style>
