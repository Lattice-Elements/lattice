/**
 * Shared HTML helpers for the docs templates.
 *
 * The implementation lives in docs/_scripts/html.js so the docs build
 * (node) and the client-side playground (browser bundle) share a single
 * source of truth. This module re-exports it to keep existing
 * `./templates/html.js` import paths working.
 */

export {
    escapeHtml,
    renderCopyButton,
    renderPreviewShell,
} from '../../../docs/_scripts/html.js';
