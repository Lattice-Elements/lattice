import { CHEVRON_SVG, CONTROL_RENDERERS } from './controls.js';
import { bodyContent, escapeHtml, hostElement, wrapSlot } from './html.js';

const CLOSE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" '
    + 'fill="currentColor" aria-hidden="true">'
    + '<path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 '
    + '.708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 '
    + '0 0 1-.708-.708L7.293 8z"/>'
    + '</svg>';

function renderCloseIconButton(slotName, ariaLabel) {
    const icon = hostElement('ltc-icon', { library: 'core', name: 'close' }, CLOSE_SVG);
    const inner = `<button type="button" aria-label="${escapeHtml(ariaLabel)}">`
        + `<span data-slot="body">${icon}</span></button>`;
    return hostElement('ltc-button', {
        variant: 'icon',
        'data-slot': slotName,
        'aria-label': ariaLabel,
    }, inner);
}

function renderSimpleHost(tag) {
    return (attrs, options) => {
        const slots = options.slots || {};
        const named = Object.entries(slots)
            .map(([name, html]) => wrapSlot('div', name, html))
            .join('');
        return hostElement(tag, attrs, `${named}${bodyContent(options)}`);
    };
}

function renderCard(attrs, options) {
    const slots = options.slots || {};
    const parts = [
        wrapSlot('div', 'media', slots.media),
        wrapSlot('div', 'header', slots.header),
        `<div data-slot="body">${bodyContent(options)}</div>`,
        wrapSlot('div', 'footer', slots.footer),
    ];
    return hostElement('ltc-card', attrs, parts.join(''));
}

function renderAlert(attrs, options) {
    const slots = options.slots || {};
    const icon = wrapSlot('div', 'icon', slots.icon);
    const body = `<div data-slot="body">${bodyContent(options)}</div>`;
    const close = attrs.closable ? renderCloseIconButton('close', 'Close') : '';
    const hostAttrs = { role: 'alert', ...attrs };
    return hostElement('ltc-alert', hostAttrs, `${icon}${body}${close}`);
}

function renderTag(attrs, options) {
    const slots = options.slots || {};
    const prefix = wrapSlot('span', 'prefix', slots.prefix);
    const body = `<span data-slot="body">${bodyContent(options)}</span>`;
    const suffix = wrapSlot('span', 'suffix', slots.suffix);
    const remove = attrs.removable ? renderCloseIconButton('remove', 'Remove') : '';
    return hostElement('ltc-tag', attrs, `${prefix}${body}${suffix}${remove}`);
}

function renderItem(tag, role) {
    return (attrs, options) => {
        const slots = options.slots || {};
        const prefix = wrapSlot('span', 'prefix', slots.prefix);
        const body = `<span data-slot="body">${bodyContent(options)}</span>`;
        const suffix = wrapSlot('span', 'suffix', slots.suffix);
        const submenu = slots.submenu ?? '';
        const inner = `${prefix}${body}${suffix}${submenu}`;
        return hostElement(tag, { role, ...attrs }, inner);
    };
}

function renderTabs(attrs, options) {
    const scrollControls = attrs['no-scroll-controls']
        ? ''
        : '<div aria-hidden="true" data-slot="scroll-start"></div>'
            + '<div aria-hidden="true" data-slot="scroll-end"></div>';
    return hostElement(
        'ltc-tabs',
        { role: 'tablist', ...attrs },
        `${bodyContent(options)}${scrollControls}`
    );
}

function renderTab(attrs, options) {
    const close = attrs.closable
        ? '<span data-slot="close" aria-hidden="true"></span>'
        : '';
    const hostAttrs = {
        role: 'tab',
        'aria-selected': String(Boolean(attrs.active)),
        ...attrs,
    };
    return hostElement('ltc-tab', hostAttrs, `${bodyContent(options)}${close}`);
}

function renderTreeItem(attrs, options) {
    const slots = options.slots || {};
    const hasNodes = Boolean(slots.nodes);
    const chevron = hasNodes
        ? hostElement('ltc-icon', { library: 'core', name: 'chevron-right' }, CHEVRON_SVG)
        : '';
    const body = `<div data-slot="body">${chevron}${bodyContent(options)}</div>`;
    const nodes = hasNodes
        ? `<div data-slot="nodes" role="group">${slots.nodes}</div>`
        : '';
    const hostAttrs = {
        role: 'treeitem',
        ...(hasNodes ? { 'aria-expanded': String(Boolean(attrs.expanded)) } : {}),
        ...attrs,
    };
    return hostElement('ltc-tree-item', hostAttrs, `${body}${nodes}`);
}

function renderProgressBar(attrs, options) {
    const value = Number(attrs.value ?? 0);
    const style = `--ltc-progress-bar-fraction: ${value / 100};`
        + (attrs.style ? ` ${attrs.style}` : '');
    const hostAttrs = {
        role: 'progressbar',
        'aria-valuemin': '0',
        'aria-valuemax': '100',
        'aria-valuenow': attrs.indeterminate ? undefined : String(value),
        'aria-label': attrs.label ?? 'Progress',
        ...attrs,
        style,
    };
    return hostElement('ltc-progress-bar', hostAttrs, bodyContent(options));
}

export const RENDERERS = {
    ...CONTROL_RENDERERS,
    'ltc-alert': renderAlert,
    'ltc-badge': renderSimpleHost('ltc-badge'),
    'ltc-button-group': renderSimpleHost('ltc-button-group'),
    'ltc-card': renderCard,
    'ltc-divider': renderSimpleHost('ltc-divider'),
    'ltc-icon': renderSimpleHost('ltc-icon'),
    'ltc-menu': renderSimpleHost('ltc-menu'),
    'ltc-menu-item': renderItem('ltc-menu-item', 'menuitem'),
    'ltc-option': renderItem('ltc-option', 'option'),
    'ltc-progress-bar': renderProgressBar,
    'ltc-router': renderSimpleHost('ltc-router'),
    'ltc-tab': renderTab,
    'ltc-tabs': renderTabs,
    'ltc-tag': renderTag,
    'ltc-tree': renderSimpleHost('ltc-tree'),
    'ltc-tree-item': renderTreeItem,
    'ltc-view': renderSimpleHost('ltc-view'),
    'ltc-visually-hidden': renderSimpleHost('ltc-visually-hidden'),
};
