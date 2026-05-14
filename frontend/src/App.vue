<script setup lang="ts">
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1><router-link to="/">AI 影像关键词提取</router-link></h1>
      <nav>
        <router-link to="/">工作台</router-link>
        <router-link to="/templates">模板管理</router-link>
      </nav>
    </header>
    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<style>
:root {
  --primary: #4f46e5;
  --primary-light: #e0e7ff;
  --danger: #dc2626;
  --warning: #f59e0b;
  --success: #16a34a;
  --border: #e5e7eb;
  --bg: #f9fafb;
  --text: #1f2937;
  --text-muted: #6b7280;
  --radius: 8px;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: var(--bg); color: var(--text); }

.app-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 24px; height: 56px; background: #fff; border-bottom: 1px solid var(--border);
}
.app-header h1 { font-size: 18px; }
.app-header h1 a { color: var(--primary); text-decoration: none; }
.app-header nav { display: flex; gap: 16px; }
.app-header nav a { color: var(--text-muted); text-decoration: none; font-size: 14px; padding: 6px 12px; border-radius: var(--radius); }
.app-header nav a:hover { color: var(--primary); background: var(--primary-light); }
.app-header nav a.router-link-exact-active { color: var(--primary); background: var(--primary-light); }

.app-main { max-width: 900px; margin: 32px auto; padding: 0 24px; }

.card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); padding: 24px; margin-bottom: 16px; }
.card-title { font-size: 16px; font-weight: 600; margin-bottom: 16px; }

.btn {
  padding: 8px 20px; border-radius: var(--radius); font-size: 14px; border: none; cursor: pointer; font-weight: 500;
  display: inline-flex; align-items: center; gap: 6px;
}
.btn-primary { background: var(--primary); color: #fff; }
.btn-primary:hover { opacity: 0.9; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-outline { background: #fff; color: var(--text); border: 1px solid var(--border); }
.btn-danger { background: var(--danger); color: #fff; }
.btn-sm { padding: 4px 12px; font-size: 13px; }

.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 14px; font-weight: 500; margin-bottom: 4px; }
.form-group input, .form-group select, .form-group textarea {
  width: 100%; padding: 8px 12px; border: 1px solid var(--border); border-radius: var(--radius); font-size: 14px;
}
.form-group textarea { resize: vertical; min-height: 80px; }

.badge {
  display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 500;
}
.badge-success { background: #dcfce7; color: var(--success); }
.badge-warning { background: #fef3c7; color: var(--warning); }
.badge-info { background: #dbeafe; color: #2563eb; }

.flex-row { display: flex; gap: 12px; align-items: center; }
.text-muted { color: var(--text-muted); font-size: 13px; }
</style>
