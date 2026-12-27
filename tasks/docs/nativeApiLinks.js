const MDN_BASE = 'https://developer.mozilla.org/en-US/docs/Web/API';
const NATIVE_EVENT_PREFIX = 'The native event';

const NATIVE_CONTROLS = {
    'ltc-button': {
        label: 'native <code>&lt;button&gt;</code> control',
        iface: 'HTMLButtonElement',
    },
    'ltc-checkbox': {
        label: 'native <code>&lt;input&gt;</code> control',
        iface: 'HTMLInputElement',
    },
    'ltc-details': {
        label: 'native <code>&lt;details&gt;</code> control',
        iface: 'HTMLElement',
    },
    'ltc-input': {
        label: 'native <code>&lt;input&gt;</code> control',
        iface: 'HTMLInputElement',
    },
    'ltc-radio': {
        label: 'native <code>&lt;input&gt;</code> control',
        iface: 'HTMLInputElement',
    },
    'ltc-radio-group': {
        label: 'native radio controls',
        iface: 'HTMLInputElement',
    },
    'ltc-range': {
        label: 'native <code>&lt;input&gt;</code> control',
        iface: 'HTMLInputElement',
    },
    'ltc-select': {
        label: 'native control',
        iface: 'HTMLSelectElement',
    },
    'ltc-textarea': {
        label: 'native <code>&lt;textarea&gt;</code> control',
        iface: 'HTMLTextAreaElement',
    },
};

const HTMLELEMENT_METHODS = new Set(['focus', 'blur', 'click']);
const CONTROL_METHODS = new Set([
    'checkValidity',
    'reportValidity',
    'setCustomValidity',
    'select',
    'setSelectionRange',
    'setRangeText',
]);
const INPUT_ONLY_METHODS = new Set(['stepUp', 'stepDown', 'showPicker']);

const NATIVE_EVENT_PATHS = {
    input: 'Element/input_event',
    change: 'HTMLElement/change_event',
};

export function nativeControlFor(tag) {
    return NATIVE_CONTROLS[tag] ?? null;
}

export function nativeMethodUrl(name, tag) {
    const control = nativeControlFor(tag);
    if (!control) return null;
    if (HTMLELEMENT_METHODS.has(name)) return `${MDN_BASE}/HTMLElement/${name}`;
    if (CONTROL_METHODS.has(name)) return `${MDN_BASE}/${control.iface}/${name}`;
    if (INPUT_ONLY_METHODS.has(name)) return `${MDN_BASE}/HTMLInputElement/${name}`;
    return null;
}

export function nativeEventUrl(event, tag) {
    if (!nativeControlFor(tag)) return null;
    if (!event.description.startsWith(NATIVE_EVENT_PREFIX)) return null;
    const path = NATIVE_EVENT_PATHS[event.name];
    return path ? `${MDN_BASE}/${path}` : null;
}
