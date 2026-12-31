import { escapeHtml } from './html.js';

const INLINE_CODE_PATTERN = /`([^`]+)`/g;

export function proseHtml(text) {
    return escapeHtml(text)
        .replaceAll(INLINE_CODE_PATTERN, (match, code) => `<code>${code}</code>`);
}

export function heading(level, id, html) {
    return `<h${level} id="${id}">${html}</h${level}>`;
}

export function sectionHeading(id, title) {
    return heading(2, id, title);
}

export function renderApiList(items) {
    return `<dl class="api-list">\n${items.join('\n')}\n</dl>`;
}

export function renderMdnLink(label, url) {
    return (
        `<a href="${url}" rel="noopener noreferrer">`
        + `<code>${escapeHtml(label)}</code></a>`
    );
}

export function renderNativeNote(prefix, links) {
    return `<p class="api-native-note">${prefix} ${links.join(', ')}.</p>`;
}
