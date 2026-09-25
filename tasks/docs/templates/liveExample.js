/**
 * Template for live playground examples.
 *
 * Each `<ltc-playground class="example" data-playground="..." id="...">`
 * gets a visible label plus an in-document preview div. The preview
 * renders in the same document (no iframe), so client-side JS just
 * fills it from the editor source.
 */
import { renderPreviewShell } from './html.js';

export function renderLiveExampleInner({ component, exampleId }) {
    const labelRow =
        `<div class="example-label">` +
        `LIVE PREVIEW ` +
        `<span>Current source / dark theme</span>` +
        `</div>`;
    return `${labelRow}${renderPreviewShell({ component, exampleId })}`;
}
