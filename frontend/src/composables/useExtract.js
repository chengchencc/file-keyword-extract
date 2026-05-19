import { ref } from 'vue';
import { api } from '@/api/client';
export function useExtract() {
    const result = ref(null);
    const extracting = ref(false);
    const error = ref(null);
    async function extract(params) {
        extracting.value = true;
        error.value = null;
        try {
            result.value = await api.extract(params);
        }
        catch (e) {
            error.value = e.message;
        }
        finally {
            extracting.value = false;
        }
    }
    function reset() {
        result.value = null;
        error.value = null;
    }
    return { result, extracting, error, extract, reset };
}
