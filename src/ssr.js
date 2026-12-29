import { bodyContent, escapeHtml, hostElement } from './ssr/html.js';
import { RENDERERS } from './ssr/renderers.js';

export const supportedSsrTags = Object.freeze(Object.keys(RENDERERS));

export function render(tag, options = {}) {
    const attrs = options.attrs ?? {};
    const renderer = RENDERERS[tag];
    if (renderer) return renderer(attrs, options);
    return hostElement(tag, attrs, bodyContent(options), false);
}

export { escapeHtml };
