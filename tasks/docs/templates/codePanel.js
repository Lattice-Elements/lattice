import { escapeHtml } from './html.js';

const HTML_TAG_OR_NEWLINE_PATTERN = /(<\/?span\b[^>]*>|\n)/g;
const LEADING_SPACE_PATTERN = /^(?:<span\b[^>]*>)*([ \t]+)/;

const LANGUAGE_LABELS = {
    html: 'HTML',
    javascript: 'JavaScript',
    css: 'CSS',
    bash: 'Shell',
};

function splitHighlightedLines(highlightedCode) {
    const lines = [];
    const openTags = [];
    let current = '';

    for (const token of highlightedCode.split(HTML_TAG_OR_NEWLINE_PATTERN)) {
        if (!token) continue;
        if (token === '\n') {
            lines.push(`${current}${'</span>'.repeat(openTags.length)}`);
            current = openTags.join('');
            continue;
        }
        if (token.startsWith('<span')) {
            openTags.push(token);
            current += token;
            continue;
        }
        if (token === '</span>') {
            openTags.pop();
            current += token;
            continue;
        }
        current += token;
    }
    lines.push(current);
    return lines;
}

function leadingIndentCount(lineHtml) {
    const match = lineHtml.match(LEADING_SPACE_PATTERN);
    if (!match) return 0;
    return match[1].replaceAll('\t', '    ').length;
}

function renderCodeLine(lineHtml) {
    const indent = leadingIndentCount(lineHtml);
    const style = indent ? ` style="--code-indent: ${indent}ch"` : '';
    return `<span class="code-line"${style}>${lineHtml}</span>`;
}

export function renderCodePanel({ language, highlightedCode, label }) {
    const heading = label
        ? escapeHtml(label)
        : LANGUAGE_LABELS[language] ?? language.toUpperCase();
    const wrappedLines = splitHighlightedLines(highlightedCode)
        .map(renderCodeLine)
        .join('\n');
    return (
        `<div class="code-panel">`
        + `<div class="code-heading">`
        + `<span class="code-language">${heading}</span>`
        + `<ltc-button class="copy" size="small">Copy</ltc-button>`
        + `</div>`
        + `<pre><code class="hljs language-${language}" `
        + `tabindex="0">${wrappedLines}</code></pre>`
        + `</div>`
    );
}
