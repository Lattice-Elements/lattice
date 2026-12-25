const LANGUAGE_LABELS = {
    html: 'HTML',
    javascript: 'JavaScript',
    css: 'CSS',
    bash: 'Shell',
};

export function renderCodePanel({ language, highlightedCode }) {
    const label = LANGUAGE_LABELS[language] ?? language.toUpperCase();
    return (
        `<div class="code-panel">`
        + `<div class="code-heading">`
        + `<span class="code-language">${label}</span>`
        + `<button class="copy" type="button">Copy</button>`
        + `</div>`
        + `<pre><code class="hljs language-${language}">${highlightedCode}</code></pre>`
        + `</div>`
    );
}
