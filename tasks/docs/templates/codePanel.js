export function renderCodePanel({ language, highlightedCode }) {
    return (
        `<div class="code-panel">
            <button class="copy" type="button">Copy</button>
            <pre>
                <code class="hljs language-${language}">${highlightedCode}</code>
            </pre>
        </div>`
    );
}
