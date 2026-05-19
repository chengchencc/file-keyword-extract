const BASE = '/api';
async function request(url, options) {
    const res = await fetch(`${BASE}${url}`, {
        headers: { 'Content-Type': 'application/json', ...options?.headers },
        ...options,
    });
    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || `HTTP ${res.status}`);
    }
    return res.json();
}
export const api = {
    uploadFile: async (file) => {
        const form = new FormData();
        form.append('file', file);
        const res = await fetch(`${BASE}/files/upload`, { method: 'POST', body: form });
        if (!res.ok) {
            const e = await res.json().catch(() => ({}));
            throw new Error(e.detail || 'Upload failed');
        }
        return res.json();
    },
    preprocessFile: (fileId, options) => request(`/files/${fileId}/preprocess`, {
        method: 'POST',
        body: JSON.stringify(options),
    }),
    extract: (body) => request('/extract', {
        method: 'POST',
        body: JSON.stringify(body),
    }),
    listTemplates: () => request('/templates'),
    getTemplate: (id) => request(`/templates/${id}`),
    createTemplate: (body) => request('/templates', { method: 'POST', body: JSON.stringify(body) }),
    deleteTemplate: (id) => request(`/templates/${id}`, { method: 'DELETE' }),
    listModels: () => request('/models'),
};
