/**
 * Template for a syntax-highlighted code block.
 *
 * Produces the same markup the docs site expects:
 * a panel wrapper, a heading row with a human-readable
 * language label plus a copy button, and the highlighted code.
 */

export function renderCodePanel({ language, label, highlightedCode }) {
    const headingRow =
        `<div class="code-heading">` +
        `<span>${label}</span>` +
        `<button class="copy" type="button">Copy</button>` +
        `</div>`;

    const codeBlock =
        `<pre>` +
        `<code class="language-${language}">${highlightedCode}</code>` +
        `</pre>`;

    return `<div class="code-panel">${headingRow}${codeBlock}</div>`;
}
