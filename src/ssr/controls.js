import {
    bodyContent, escapeHtml, hostElement, pickAttrs, renderAttrs, wrapSlot,
} from './html.js';

const INPUT_FORWARDED = [
    'name', 'type', 'value', 'placeholder', 'disabled', 'readonly', 'required',
    'autofocus', 'autocomplete', 'min', 'max', 'step', 'minlength', 'maxlength',
    'pattern',
];

const TEXTAREA_FORWARDED = [
    'name', 'placeholder', 'disabled', 'readonly', 'required', 'autofocus',
    'autocomplete', 'minlength', 'maxlength', 'rows',
];

const BUTTON_FORWARDED = [
    'type', 'name', 'value', 'disabled', 'autofocus', 'aria-label',
    'aria-describedby', 'aria-expanded', 'aria-haspopup',
];

const LINK_FORWARDED = [
    'href', 'autofocus', 'aria-label',
    'aria-describedby', 'aria-expanded', 'aria-haspopup',
];

const CHECKBOX_FORWARDED = ['name', 'value', 'checked', 'disabled', 'required'];
const RADIO_FORWARDED = ['name', 'value', 'checked', 'disabled', 'required'];
const RANGE_FORWARDED = ['name', 'value', 'min', 'max', 'step', 'disabled'];

export const CARET_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" '
    + 'viewBox="4 4 16 16" fill="none" stroke="currentColor" stroke-width="1.75" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<polyline points="6 9 12 15 18 9"/>'
    + '</svg>';

export const CHEVRON_ATTRS = {
    class: 'ltc-chevron',
    library: 'core',
    name: 'chevron-right',
};

export const CHEVRON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" '
    + 'fill="currentColor" aria-hidden="true">'
    + '<path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 '
    + '.708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"/>'
    + '</svg>';

function controlIdFor(attrs, options, fallback) {
    if (options.id) return options.id;
    if (attrs.id) return `${attrs.id}-control`;
    return fallback;
}

function labelIdFor(attrs, options) {
    if (options.id) return `${options.id}-label`;
    if (attrs.id) return `${attrs.id}-label`;
    return undefined;
}

function renderFieldLabel(attrs, slots, controlId) {
    const labelAttrs = renderAttrs({ 'data-slot': 'label', for: controlId });
    if (slots.label) return `<label${labelAttrs}>${slots.label}</label>`;
    if (!attrs.label) return '';
    return `<label${labelAttrs}>${escapeHtml(attrs.label)}</label>`;
}

function renderHelpText(slots) {
    return wrapSlot('div', 'help-text', slots['help-text']);
}

function buttonControlAttrs(attrs, native) {
    const controlAttrs = {
        type: 'button',
        ...pickAttrs(attrs, BUTTON_FORWARDED),
        ...native,
    };
    if (attrs.loading) controlAttrs.disabled = true;
    return ['button', controlAttrs];
}

function linkControlAttrs(attrs, native) {
    const controlAttrs = { ...pickAttrs(attrs, LINK_FORWARDED), ...native };
    if (!attrs.loading && !attrs.disabled) return ['a', controlAttrs];
    const inactiveAttrs = { href: undefined, role: 'link', 'aria-disabled': 'true' };
    return ['a', { ...controlAttrs, ...inactiveAttrs }];
}

function isLinkButton(attrs, native) {
    return Boolean(attrs.href || native?.href);
}

function renderButton(attrs, options) {
    const slots = options.slots || {};
    const native = options.control;
    const [tag, controlAttrs] = isLinkButton(attrs, native)
        ? linkControlAttrs(attrs, native)
        : buttonControlAttrs(attrs, native);
    const prefix = wrapSlot('span', 'prefix', slots.prefix);
    const body = `<span data-slot="body">${bodyContent(options)}</span>`;
    const suffix = wrapSlot('span', 'suffix', slots.suffix);
    const caret = attrs.caret
        ? `<ltc-icon class="ltc-caret" library="core" name="caret" aria-hidden="true">`
            + `${CARET_SVG}</ltc-icon>`
        : '';
    const inner = `<${tag}${renderAttrs(controlAttrs)}>`
        + `${prefix}${body}${suffix}${caret}</${tag}>`;
    return hostElement('ltc-button', attrs, inner);
}

function renderInput(attrs, options) {
    const slots = options.slots || {};
    const controlId = controlIdFor(attrs, options);
    const controlAttrs = {
        id: controlId,
        type: 'text',
        ...pickAttrs(attrs, INPUT_FORWARDED),
    };
    const label = renderFieldLabel(attrs, slots, controlId);
    const prefix = wrapSlot('span', 'prefix', slots.prefix);
    const suffix = wrapSlot('span', 'suffix', slots.suffix);
    const clearHidden = !attrs.value || attrs.disabled || attrs.readonly;
    const clear = attrs.clearable
        ? `<button${renderAttrs({
            type: 'button',
            class: 'ltc-input-clear',
            tabindex: '-1',
            'aria-label': 'Clear entry',
            hidden: clearHidden,
        })}></button>`
        : '';
    const box = `<div class="ltc-input-box">${prefix}<input${renderAttrs(controlAttrs)}>`
        + `${clear}${suffix}</div>`;
    return hostElement('ltc-input', attrs, `${label}${box}${renderHelpText(slots)}`);
}

function renderTextarea(attrs, options) {
    const slots = options.slots || {};
    const controlId = controlIdFor(attrs, options);
    const controlAttrs = {
        id: controlId,
        rows: 4,
        ...pickAttrs(attrs, TEXTAREA_FORWARDED),
    };
    const label = renderFieldLabel(attrs, slots, controlId);
    const value = escapeHtml(attrs.value ?? bodyContent(options));
    const textarea = `<textarea${renderAttrs(controlAttrs)}>${value}</textarea>`;
    return hostElement(
        'ltc-textarea',
        attrs,
        `${label}${textarea}${renderHelpText(slots)}`
    );
}

function renderCheckbox(attrs, options) {
    const slots = options.slots || {};
    const controlAttrs = {
        type: 'checkbox',
        role: attrs.variant === 'switch' ? 'switch' : undefined,
        ...pickAttrs(attrs, CHECKBOX_FORWARDED),
    };
    const box = '<span class="ltc-checkbox-box"></span>';
    const label = `<label data-slot="body"><input${renderAttrs(controlAttrs)}>${box}`
        + `${bodyContent(options)}</label>`;
    return hostElement('ltc-checkbox', attrs, `${label}${renderHelpText(slots)}`);
}

function renderDetails(attrs, options) {
    const slots = options.slots || {};
    const summaryContent = slots.summary ?? escapeHtml(attrs.summary ?? '');
    const chevron = hostElement(
        'ltc-icon',
        CHEVRON_ATTRS,
        CHEVRON_SVG
    );
    const detailsAttrs = pickAttrs(attrs, ['open', 'name']);
    const inner = `<details${renderAttrs(detailsAttrs)}>`
        + `<summary>${summaryContent}${chevron}</summary>`
        + `<div data-slot="body">${bodyContent(options)}</div>`
        + '</details>';
    return hostElement('ltc-details', attrs, inner);
}

function renderRange(attrs, options) {
    const slots = options.slots || {};
    const controlId = controlIdFor(attrs, options);
    const min = Number(attrs.min ?? 0);
    const max = Number(attrs.max ?? 100);
    const value = Number(attrs.value ?? 0);
    const fraction = max > min ? (value - min) / (max - min) : 0;
    const controlAttrs = {
        id: controlId,
        type: 'range',
        value,
        ...pickAttrs(attrs, RANGE_FORWARDED),
    };
    const label = renderFieldLabel(attrs, slots, controlId);
    const box = `<div class="ltc-range-box" style="--ltc-range-fraction: ${fraction};">`
        + `<input${renderAttrs(controlAttrs)}></div>`;
    const refs = slots.reference
        ? `<div class="ltc-range-references">${slots.reference}</div>`
        : '';
    return hostElement(
        'ltc-range',
        attrs,
        `${label}${box}${refs}${renderHelpText(slots)}`
    );
}

function renderRadio(attrs, options) {
    const slots = options.slots || {};
    const controlAttrs = {
        type: 'radio',
        ...pickAttrs(attrs, RADIO_FORWARDED),
    };
    const prefix = wrapSlot('span', 'prefix', slots.prefix);
    const suffix = wrapSlot('span', 'suffix', slots.suffix);
    const body = `${prefix}${bodyContent(options)}${suffix}`;
    const content = `<span data-slot="body">${body}</span>`;
    const label = `<label><input${renderAttrs(controlAttrs)}>${content}</label>`;
    return hostElement('ltc-radio', attrs, label);
}

function renderRadioGroup(attrs, options) {
    const slots = options.slots || {};
    const labelId = labelIdFor(attrs, options);
    const labelContent = slots.label ?? escapeHtml(attrs.label ?? '');
    const hasLabel = Boolean(labelContent);
    const labelAttrs = renderAttrs({
        'data-slot': 'label',
        id: labelId,
        hidden: !hasLabel,
    });
    const label = `<div${labelAttrs}>${labelContent}</div>`;
    const fieldsetAttrs = renderAttrs({
        'data-slot': 'body',
        role: 'presentation',
        disabled: attrs.disabled,
    });
    const fieldset = `<fieldset${fieldsetAttrs}>${bodyContent(options)}</fieldset>`;
    const hostAttrs = {
        role: 'radiogroup',
        'aria-labelledby': hasLabel ? labelId : undefined,
        ...attrs,
    };
    return hostElement(
        'ltc-radio-group',
        hostAttrs,
        `${label}${fieldset}${renderHelpText(slots)}`
    );
}

function renderSplitPanel(attrs, options) {
    const slots = options.slots || {};
    const position = Number(attrs.position ?? 50);
    const orientation = attrs.vertical ? 'horizontal' : 'vertical';
    const start = wrapSlot('div', 'start', slots.start);
    const end = wrapSlot('div', 'end', slots.end);
    const dividerAttrs = renderAttrs({
        role: 'separator',
        tabindex: attrs.disabled ? undefined : '0',
        'aria-valuemin': '0',
        'aria-valuemax': '100',
        'aria-valuenow': String(position),
        'aria-orientation': orientation,
    });
    const divider = `<div${dividerAttrs}>${slots.divider ?? ''}</div>`;
    const style = `--ltc-split-panel-position: ${position}%;`
        + (attrs.style ? ` ${attrs.style}` : '');
    return hostElement(
        'ltc-split-panel',
        { ...attrs, style },
        `${start}${divider}${end}`
    );
}

export const CONTROL_RENDERERS = {
    'ltc-button': renderButton,
    'ltc-checkbox': renderCheckbox,
    'ltc-details': renderDetails,
    'ltc-input': renderInput,
    'ltc-radio': renderRadio,
    'ltc-radio-group': renderRadioGroup,
    'ltc-range': renderRange,
    'ltc-split-panel': renderSplitPanel,
    'ltc-textarea': renderTextarea,
};
