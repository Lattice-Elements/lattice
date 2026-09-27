export function renderCodePanel({ language, highlightedCode }) {
    return (
        `<div class="code-panel">
            <pre>
                <code class="hljs language-${language}">${highlightedCode}</code>
            </pre>
        </div>`
    );
}
