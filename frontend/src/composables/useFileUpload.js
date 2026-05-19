import { ref } from 'vue';
import { api } from '@/api/client';
export function useFileUpload() {
    const file = ref(null);
    const fileInfo = ref(null);
    const uploading = ref(false);
    const error = ref(null);
    const previewUrl = ref(null);
    async function upload(f) {
        file.value = f;
        uploading.value = true;
        error.value = null;
        try {
            const info = await api.uploadFile(f);
            fileInfo.value = info;
            previewUrl.value = `/api/files/${info.id}/preview?type=original`;
        }
        catch (e) {
            error.value = e.message;
        }
        finally {
            uploading.value = false;
        }
    }
    function reset() {
        file.value = null;
        fileInfo.value = null;
        error.value = null;
        previewUrl.value = null;
    }
    return { file, fileInfo, uploading, error, previewUrl, upload, reset };
}
