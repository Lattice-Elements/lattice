const ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    '\'': '&#39;',
};
const ESCAPE_PATTERN = /[&<>"']/g;

export function escapeHtml(value) {
    return String(value ?? '').replace(ESCAPE_PATTERN, ch => ESCAPE_MAP[ch]);
}

export function renderAttrs(attrs = {}) {
    const parts = [];
    for (const [name, value] of Object.entries(attrs)) {
        if (value === false || value === null || value === undefined) continue;
        if (value === true) {
            parts.push(name);
            continue;
        }
        parts.push(`${name}="${escapeHtml(value)}"`);
    }
    return parts.length ? ` ${parts.join(' ')}` : '';
}

export function mergeClass(existing, marker) {
    if (!existing) return marker;
    const tokens = String(existing).split(/\s+/).filter(Boolean);
    if (!tokens.includes(marker)) tokens.unshift(marker);
    return tokens.join(' ');
}

export function pickAttrs(attrs, names) {
    const picked = {};
    for (const name of names) {
        if (attrs[name] === undefined) continue;
        picked[name] = attrs[name];
    }
    return picked;
}

export function bodyContent(options = {}) {
    if (options.body !== undefined) return String(options.body);
    if (options.text !== undefined) return escapeHtml(options.text);
    return '';
}

export function wrapSlot(tag, slotName, content, extraAttrs = {}) {
    if (!content) return '';
    const attrs = renderAttrs({ 'data-slot': slotName, ...extraAttrs });
    return `<${tag}${attrs}>${content}</${tag}>`;
}

export function hostElement(tag, attrs, innerHtml, ssr = true) {
    const merged = {
        ...attrs,
        class: mergeClass(attrs?.class, tag),
        ...(ssr ? { 'data-ssr': true } : {}),
    };
    return `<${tag}${renderAttrs(merged)}>${innerHtml}</${tag}>`;
}
