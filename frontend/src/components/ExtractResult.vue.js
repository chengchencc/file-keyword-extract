/// <reference types="../../node_modules/.vue-global-types/vue_3.5_0_0_0.d.ts" />
import FieldConsensus from './FieldConsensus.vue';
const __VLS_props = defineProps();
function confidenceClass(score) {
    if (score >= 0.9)
        return 'conf-high';
    if (score >= 0.6)
        return 'conf-mid';
    return 'conf-low';
}
function bboxStr(bbox) {
    const xs = bbox.map(p => p[0]);
    const ys = bbox.map(p => p[1]);
    return `(${Math.min(...xs)},${Math.min(...ys)}) ${Math.max(...xs) - Math.min(...xs)}×${Math.max(...ys) - Math.min(...ys)}`;
}
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['ocr-section']} */ ;
/** @type {__VLS_StyleScopedClasses['ocr-table']} */ ;
/** @type {__VLS_StyleScopedClasses['ocr-table']} */ ;
/** @type {__VLS_StyleScopedClasses['ocr-table']} */ ;
/** @type {__VLS_StyleScopedClasses['raw-section']} */ ;
/** @type {__VLS_StyleScopedClasses['raw-section']} */ ;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "card" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "card-title" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "result-meta" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
    ...{ class: "badge badge-info" },
});
(__VLS_ctx.result.mode === 'vision' ? '视觉识别' : 'OCR+LLM');
for (const [m] of __VLS_getVForSourceType((__VLS_ctx.result.models_used))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "badge badge-info" },
        key: (m),
    });
    (m);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "fields-section" },
});
for (const [field] of __VLS_getVForSourceType((__VLS_ctx.result.resolved.fields))) {
    /** @type {[typeof FieldConsensus, ]} */ ;
    // @ts-ignore
    const __VLS_0 = __VLS_asFunctionalComponent(FieldConsensus, new FieldConsensus({
        key: (field.key),
        field: (field),
    }));
    const __VLS_1 = __VLS_0({
        key: (field.key),
        field: (field),
    }, ...__VLS_functionalComponentArgsRest(__VLS_0));
}
if (__VLS_ctx.result.mode === 'ocr' && __VLS_ctx.result.ocr_result?.length) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.details, __VLS_intrinsicElements.details)({
        ...{ class: "ocr-section" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.summary, __VLS_intrinsicElements.summary)({});
    (__VLS_ctx.result.ocr_result.length);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.table, __VLS_intrinsicElements.table)({
        ...{ class: "ocr-table" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.thead, __VLS_intrinsicElements.thead)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({
        ...{ class: "col-text" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({
        ...{ class: "col-conf" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({
        ...{ class: "col-bbox" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.tbody, __VLS_intrinsicElements.tbody)({});
    for (const [block, i] of __VLS_getVForSourceType((__VLS_ctx.result.ocr_result))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({
            key: (i),
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
            ...{ class: "col-text" },
        });
        (block.text || '(空)');
        __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
            ...{ class: "col-conf" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            ...{ class: "conf-bar" },
            ...{ class: (__VLS_ctx.confidenceClass(block.confidence)) },
        });
        ((block.confidence * 100).toFixed(1));
        __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
            ...{ class: "col-bbox" },
        });
        (__VLS_ctx.bboxStr(block.bbox));
    }
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.details, __VLS_intrinsicElements.details)({
    ...{ class: "raw-section" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.summary, __VLS_intrinsicElements.summary)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.pre, __VLS_intrinsicElements.pre)({});
(JSON.stringify(__VLS_ctx.result.raw, null, 2));
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['card-title']} */ ;
/** @type {__VLS_StyleScopedClasses['result-meta']} */ ;
/** @type {__VLS_StyleScopedClasses['badge']} */ ;
/** @type {__VLS_StyleScopedClasses['badge-info']} */ ;
/** @type {__VLS_StyleScopedClasses['badge']} */ ;
/** @type {__VLS_StyleScopedClasses['badge-info']} */ ;
/** @type {__VLS_StyleScopedClasses['fields-section']} */ ;
/** @type {__VLS_StyleScopedClasses['ocr-section']} */ ;
/** @type {__VLS_StyleScopedClasses['ocr-table']} */ ;
/** @type {__VLS_StyleScopedClasses['col-text']} */ ;
/** @type {__VLS_StyleScopedClasses['col-conf']} */ ;
/** @type {__VLS_StyleScopedClasses['col-bbox']} */ ;
/** @type {__VLS_StyleScopedClasses['col-text']} */ ;
/** @type {__VLS_StyleScopedClasses['col-conf']} */ ;
/** @type {__VLS_StyleScopedClasses['conf-bar']} */ ;
/** @type {__VLS_StyleScopedClasses['col-bbox']} */ ;
/** @type {__VLS_StyleScopedClasses['raw-section']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            FieldConsensus: FieldConsensus,
            confidenceClass: confidenceClass,
            bboxStr: bboxStr,
        };
    },
    __typeProps: {},
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
    __typeProps: {},
});
; /* PartiallyEnd: #4569/main.vue */
