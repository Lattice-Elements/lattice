/**
 * Shared HTML helpers for the docs templates.
 */

const HTML_ESCAPES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
};

const ESCAPE_PATTERN = /[&<>"']/g;

export function escapeHtml(value) {
    return value.replace(ESCAPE_PATTERN, (character) => HTML_ESCAPES[character]);
}
