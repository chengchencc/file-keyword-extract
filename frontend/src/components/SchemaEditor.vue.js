const props = defineProps();
const emit = defineEmits();
const fieldTypes = [
    { value: 'string', label: '文本' },
    { value: 'number', label: '数字' },
    { value: 'date', label: '日期' },
    { value: 'boolean', label: '布尔' },
];
function addField() {
    const newFields = [...props.fields, { key: '', label: '', type: 'string', description: '' }];
    emit('update', newFields);
}
function removeField(index) {
    const newFields = props.fields.filter((_, i) => i !== index);
    emit('update', newFields);
}
function updateField(index, patch) {
    const newFields = props.fields.map((f, i) => (i === index ? { ...f, ...patch } : f));
    if (patch.label && !patch.key) {
        // Auto-generate key from label (pinyin-like)
        const key = patch.label.toLowerCase().replace(/\s+/g, '_');
        newFields[index].key = key;
    }
    emit('update', newFields);
}
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
if (__VLS_ctx.fields.length === 0) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "text-muted" },
        ...{ style: {} },
    });
}
for (const [field, i] of __VLS_getVForSourceType((__VLS_ctx.fields))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        key: (i),
        ...{ class: "field-row" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        ...{ onInput: (...[$event]) => {
                __VLS_ctx.updateField(i, { key: $event.target.value });
            } },
        placeholder: "字段 key",
        ...{ class: "field-input" },
        readonly: (__VLS_ctx.readonly),
    });
    (field.key);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        ...{ onInput: (...[$event]) => {
                __VLS_ctx.updateField(i, { label: $event.target.value });
            } },
        placeholder: "字段名称",
        ...{ class: "field-input" },
        readonly: (__VLS_ctx.readonly),
    });
    (field.label);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.select, __VLS_intrinsicElements.select)({
        ...{ onChange: (...[$event]) => {
                __VLS_ctx.updateField(i, { type: $event.target.value });
            } },
        value: (field.type),
        ...{ class: "field-input field-select" },
        disabled: (__VLS_ctx.readonly),
    });
    for (const [t] of __VLS_getVForSourceType((__VLS_ctx.fieldTypes))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
            key: (t.value),
            value: (t.value),
        });
        (t.label);
    }
    if (!__VLS_ctx.readonly) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(!__VLS_ctx.readonly))
                        return;
                    __VLS_ctx.removeField(i);
                } },
            ...{ class: "btn btn-outline btn-sm" },
        });
    }
}
if (!__VLS_ctx.readonly) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (__VLS_ctx.addField) },
        ...{ class: "btn btn-outline btn-sm" },
        ...{ style: {} },
    });
}
/** @type {__VLS_StyleScopedClasses['text-muted']} */ ;
/** @type {__VLS_StyleScopedClasses['field-row']} */ ;
/** @type {__VLS_StyleScopedClasses['field-input']} */ ;
/** @type {__VLS_StyleScopedClasses['field-input']} */ ;
/** @type {__VLS_StyleScopedClasses['field-input']} */ ;
/** @type {__VLS_StyleScopedClasses['field-select']} */ ;
/** @type {__VLS_StyleScopedClasses['btn']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-outline']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-sm']} */ ;
/** @type {__VLS_StyleScopedClasses['btn']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-outline']} */ ;
/** @type {__VLS_StyleScopedClasses['btn-sm']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            fieldTypes: fieldTypes,
            addField: addField,
            removeField: removeField,
            updateField: updateField,
        };
    },
    __typeEmits: {},
    __typeProps: {},
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
    __typeEmits: {},
    __typeProps: {},
});
; /* PartiallyEnd: #4569/main.vue */
