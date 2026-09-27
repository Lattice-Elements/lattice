// Pure HTML helpers shared by the docs build (node) and the
// client-side playground (browser bundle). No DOM access here, so
// both runtimes can import this module.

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

// The in-document live-preview shell. Emitted at build time (see
// tasks/docs/templates/liveExample.js) and re-emitted by
// <ltc-playground> when it upgrades (see ./playground.js), so both
// stay identical by construction.
export function renderPreviewShell({ component, exampleId }) {
    return (
        `<div class="component-preview">
            <div class="preview-stage" 
                 aria-label="Live ${component} example: ${exampleId}"></div>
        </div>`
    );
}

// The copy button used on static code panels and inside playgrounds.
export function renderCopyButton() {
    return `<button class="copy" type="button">Copy</button>`;
}
