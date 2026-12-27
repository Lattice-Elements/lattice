import { escapeHtml } from './html.js';

const LANGUAGE_LABELS = {
    html: 'HTML',
    javascript: 'JavaScript',
    css: 'CSS',
    bash: 'Shell',
};

export function renderCodePanel({ language, highlightedCode, label }) {
    const heading = label
        ? escapeHtml(label)
        : LANGUAGE_LABELS[language] ?? language.toUpperCase();
    return (
        `<div class="code-panel">`
        + `<div class="code-heading">`
        + `<span class="code-language">${heading}</span>`
        + `<button class="copy" type="button">Copy</button>`
        + `</div>`
        + `<pre><code class="hljs language-${language}" `
        + `tabindex="0">${highlightedCode}</code></pre>`
        + `</div>`
    );
}
