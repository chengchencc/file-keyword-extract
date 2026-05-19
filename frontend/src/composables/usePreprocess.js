import { reactive, ref } from 'vue';
import { api } from '@/api/client';
export function usePreprocess() {
    const options = reactive({
        enabled: true,
        detect_document: true,
        correct_skew: true,
        enhance_contrast: true,
    });
    const result = ref(null);
    const processing = ref(false);
    const processedPreviewUrl = ref(null);
    async function run(fileId) {
        processing.value = true;
        try {
            result.value = await api.preprocessFile(fileId, { ...options });
            processedPreviewUrl.value = `/api/files/${fileId}/preview?type=processed`;
        }
        finally {
            processing.value = false;
        }
    }
    return { options, result, processing, processedPreviewUrl, run };
}
