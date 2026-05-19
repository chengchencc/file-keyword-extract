/// <reference types="../../node_modules/.vue-global-types/vue_3.5_0_0_0.d.ts" />
import { computed, onMounted, ref } from 'vue';
import FileUpload from '@/components/FileUpload.vue';
import TemplateSelector from '@/components/TemplateSelector.vue';
import SchemaEditor from '@/components/SchemaEditor.vue';
import PreprocessPreview from '@/components/PreprocessPreview.vue';
import ExtractResult from '@/components/ExtractResult.vue';
import { useFileUpload } from '@/composables/useFileUpload';
import { usePreprocess } from '@/composables/usePreprocess';
import { useExtract } from '@/composables/useExtract';
import { useTemplates } from '@/composables/useTemplates';
import { api } from '@/api/client';
// ── Composables ──
const { fileInfo, uploading, error: uploadError, previewUrl, upload, reset: resetUpload, } = useFileUpload();
const { options: preprocessOptions, processing: preprocessProcessing, processedPreviewUrl, run: runPreprocess, } = usePreprocess();
const { result: extractResult, extracting, error: extractError, extract, reset: resetExtract, } = useExtract();
const { templates, fetchTemplates, createTemplate, deleteTemplate, } = useTemplates();
// ── State ──
const selectedTemplateId = ref(null);
const customFields = ref([]);
const mode = ref('vision');
const selectedModels = ref(['claude']);
const availableModels = ref([]);
// Step tracking
const step = ref('upload');
// ── Computed ──
const currentFields = computed(() => {
    if (selectedTemplateId.value) {
        const tpl = templates.value.find(t => t.id === selectedTemplateId.value);
        return tpl?.fields ?? [];
    }
    return customFields.value;
});
// ── Actions ──
async function onFileSelect(file) {
    await upload(file);
    step.value = 'configure';
}
async function handlePreprocess() {
    if (!fileInfo.value)
        return;
    await runPreprocess(fileInfo.value.id);
}
function onPreprocessToggle(key, value) {
    ;
    preprocessOptions[key] = value;
    if (key === 'enabled' && !value) {
        preprocessOptions.correct_skew = preprocessOptions.correct_skew; // no-op for reactivity
    }
}
async function runExtraction() {
    if (!fileInfo.value)
        return;
    resetExtract();
    await extract({
        file_id: fileInfo.value.id,
        template_id: selectedTemplateId.value ?? undefined,
        custom_fields: selectedTemplateId.value ? undefined : customFields.value,
        mode: mode.value,
        models: selectedModels.value,
        preprocess: { ...preprocessOptions },
    });
    step.value = 'result';
}
function resetAll() {
    resetUpload();
    resetExtract();
    selectedTemplateId.value = null;
    customFields.value = [];
    step.value = 'upload';
}
// ── Init ──
onMounted(async () => {
    fetchTemplates();
    availableModels.value = await api.listModels();
    if (availableModels.value.length > 0) {
        selectedModels.value = [availableModels.value[0].name];
    }
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
if (__VLS_ctx.step === 'upload') {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "card" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "card-title" },
    });
    /** @type {[typeof FileUpload, ]} */ ;
    // @ts-ignore
    const __VLS_0 = __VLS_asFunctionalComponent(FileUpload, new FileUpload({
        ...{ 'onSelect': {} },
    }));
    const __VLS_1 = __VLS_0({
        ...{ 'onSelect': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_0));
    let __VLS_3;
    let __VLS_4;
    let __VLS_5;
    const __VLS_6 = {
        onSelect: (__VLS_ctx.onFileSelect)
    };
    var __VLS_2;
    if (__VLS_ctx.uploadError) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "error-msg" },
        });
        (__VLS_ctx.uploadError);
    }
}
if (__VLS_ctx.step === 'configure') {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "card" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "card-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "flex-row" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    (__VLS_ctx.fileInfo?.original_name);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "text-muted" },
    });
    (((__VLS_ctx.fileInfo?.size_bytes ?? 0) / 1024).toFixed(1));
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (__VLS_ctx.resetAll) },
        ...{ class: "btn btn-outline btn-sm" },
    });
    /** @type {[typeof PreprocessPreview, ]} */ ;
    // @ts-ignore
    const __VLS_7 = __VLS_asFunctionalComponent(PreprocessPreview, new PreprocessPreview({
        ...{ 'onToggle': {} },
        options: (__VLS_ctx.preprocessOptions),
        originalUrl: (__VLS_ctx.previewUrl),
        processedUrl: (__VLS_ctx.processedPreviewUrl),
        processing: (__VLS_ctx.preprocessProcessing),
    }));
    const __VLS_8 = __VLS_7({
        ...{ 'onToggle': {} },
        options: (__VLS_ctx.preprocessOptions),
        originalUrl: (__VLS_ctx.previewUrl),
        processedUrl: (__VLS_ctx.processedPreviewUrl),
        processing: (__VLS_ctx.preprocessProcessing),
    }, ...__VLS_functionalComponentArgsRest(__VLS_7));
    let __VLS_10;
    let __VLS_11;
    let __VLS_12;
    const __VLS_13 = {
        onToggle: ((k, v) => __VLS_ctx.preprocessOptions[k] = v)
    };
    var __VLS_9;
    if (__VLS_ctx.previewUrl) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "card" },
            ...{ style: {} },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (__VLS_ctx.handlePreprocess) },
            ...{ class: "btn btn-outline" },
            disabled: (__VLS_ctx.preprocessProcessing),
        });
        (__VLS_ctx.preprocessProcessing ? '处理中...' : '执行预处理');
    }
    /** @type {[typeof TemplateSelector, ]} */ ;
    // @ts-ignore
    const __VLS_14 = __VLS_asFunctionalComponent(TemplateSelector, new TemplateSelector({
        ...{ 'onSelect': {} },
        templates: (__VLS_ctx.templates),
        selectedId: (__VLS_ctx.selectedTemplateId),
    }));
    const __VLS_15 = __VLS_14({
        ...{ 'onSelect': {} },
        templates: (__VLS_ctx.templates),
        selectedId: (__VLS_ctx.selectedTemplateId),
    }, ...__VLS_functionalComponentArgsRest(__VLS_14));
    let __VLS_17;
    let __VLS_18;
    let __VLS_19;
    const __VLS_20 = {
        onSelect: (id => __VLS_ctx.selectedTemplateId = id)
    };
    var __VLS_16;
    if (__VLS_ctx.selectedTemplateId === null) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "card" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "card-title" },
        });
        /** @type {[typeof SchemaEditor, ]} */ ;
        // @ts-ignore
        const __VLS_21 = __VLS_asFunctionalComponent(SchemaEditor, new SchemaEditor({
            ...{ 'onUpdate': {} },
            fields: (__VLS_ctx.customFields),
        }));
        const __VLS_22 = __VLS_21({
            ...{ 'onUpdate': {} },
            fields: (__VLS_ctx.customFields),
        }, ...__VLS_functionalComponentArgsRest(__VLS_21));
        let __VLS_24;
        let __VLS_25;
        let __VLS_26;
        const __VLS_27 = {
            onUpdate: (f => __VLS_ctx.customFields = f)
        };
        var __VLS_23;
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "card" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "card-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "form-group" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "flex-row" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
        ...{ class: "radio-label" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        type: "radio",
        value: "vision",
    });
    (__VLS_ctx.mode);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
        ...{ class: "radio-label" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        type: "radio",
        value: "ocr",
    });
    (__VLS_ctx.mode);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "form-group" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "flex-row" },
    });
    for (const [m] of __VLS_getVForSourceType((__VLS_ctx.availableModels))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
            key: (m.name),
            ...{ class: "checkbox-label" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
            type: "checkbox",
            value: (m.name),
        });
        (__VLS_ctx.selectedModels);
        (m.name);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            ...{ class: "text-muted" },
        });
        (m.provider);
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ style: {} },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (__VLS_ctx.runExtraction) },
        ...{ class: "btn btn-primary" },
        disabled: (__VLS_ctx.currentFields.length === 0 || __VLS_ctx.selectedModels.length === 0 || __VLS_ctx.extracting),
    });
    (__VLS_ctx.extracting ? '提取中...' : '开始提取');
}
if (__VLS_ctx.step === 'result') {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "flex-row" },
        ...{ style: {} },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.step === 'result'))
                    return;
                __VLS_ctx.step = 'configure';
            } },
        ...{ class: "btn btn-outline btn-sm" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (__VLS_ctx.resetAll) },
        ...{ class: "btn btn-outline btn-sm" },
    });
    if (__VLS_ctx.extractError) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "card" },
            ...{ style: {} },
        });
        (__VLS_ctx.extractError);
    }
    if (__VLS_ctx.extractResult) {
        /** @type {[typeof ExtractResult, ]} */ ;
        // @ts-ignore
        const __VLS_28 = __VLS_asFunctionalComponent(ExtractResult, new ExtractResult({
            result: (__VLS_ctx.extractResult),
        }));
        const __VLS_29 = __VLS_28({
            result: (__VLS_ctx.extractResult),
        }, ...__VLS_functionalComponentArgsRest(__VLS_28));
    }
}
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['card-title']} */ ;
/** @type {__VLS_StyleScopedClasses['error-msg']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['card-title']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-row']} */ ;
/** @type {__VLS_StyleScopedClasses['text-muted']} */ ;
/** @type {__VLS_StyleScopedClasses['btn']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-outline']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-sm']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['btn']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-outline']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['card-title']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['card-title']} */ ;
/** @type {__VLS_StyleScopedClasses['form-group']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-row']} */ ;
/** @type {__VLS_StyleScopedClasses['radio-label']} */ ;
/** @type {__VLS_StyleScopedClasses['radio-label']} */ ;
/** @type {__VLS_StyleScopedClasses['form-group']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-row']} */ ;
/** @type {__VLS_StyleScopedClasses['checkbox-label']} */ ;
/** @type {__VLS_StyleScopedClasses['text-muted']} */ ;
/** @type {__VLS_StyleScopedClasses['btn']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-primary']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-row']} */ ;
/** @type {__VLS_StyleScopedClasses['btn']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-outline']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-sm']} */ ;
/** @type {__VLS_StyleScopedClasses['btn']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-outline']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-sm']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            FileUpload: FileUpload,
            TemplateSelector: TemplateSelector,
            SchemaEditor: SchemaEditor,
            PreprocessPreview: PreprocessPreview,
            ExtractResult: ExtractResult,
            fileInfo: fileInfo,
            uploadError: uploadError,
            previewUrl: previewUrl,
            preprocessOptions: preprocessOptions,
            preprocessProcessing: preprocessProcessing,
            processedPreviewUrl: processedPreviewUrl,
            extractResult: extractResult,
            extracting: extracting,
            extractError: extractError,
            templates: templates,
            selectedTemplateId: selectedTemplateId,
            customFields: customFields,
            mode: mode,
            selectedModels: selectedModels,
            availableModels: availableModels,
            step: step,
            currentFields: currentFields,
            onFileSelect: onFileSelect,
            handlePreprocess: handlePreprocess,
            runExtraction: runExtraction,
            resetAll: resetAll,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
