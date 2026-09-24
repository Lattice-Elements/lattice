/**
 * Template for live playground examples.
 *
 * Each `<div class="example" data-playground="..." id="...">`
 * gets a visible label plus a sandboxed iframe shell. The iframe
 * starts hidden; client-side JS fills it in lazily.
 */

export function renderLiveExampleInner({ component, exampleId }) {
    const labelRow =
        `<div class="example-label">` +
        `LIVE PREVIEW ` +
        `<span>Current source / dark theme</span>` +
        `</div>`;

    const previewFrame =
        `<div class="component-preview">` +
        `<iframe sandbox="allow-scripts" hidden title="Live ${component} example: ${exampleId}"></iframe>` +
        `</div>`;

    return `${labelRow}${previewFrame}`;
}
