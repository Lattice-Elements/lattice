// Client-side runtime for the docs site: live playground previews,
// editor highlighting, copy/reset buttons, and static code copying.
//
// Built pages are progressively enhanced: without JavaScript the page
// shows the static highlighted snippet and the preview iframe stays
// hidden. With JavaScript each `[data-playground]` example gets an
// editable textarea plus a sandboxed iframe preview that renders the
// markup against the component snapshot in ./assets/components
// (see tasks/buildDocs/buildDocs.js).

import Prism from 'prismjs';

const DEBOUNCE_MS = 400;
const COMPONENT_SCRIPT = './assets/components/index.js';
const COMPONENT_STYLESHEET = './assets/components/css/index.css';

function getExampleLanguage(sourceCode) {
    const match = /language-([a-z]+)/.exec(sourceCode.className);
    if (match && Prism.languages[match[1]]) return match[1];
    return 'html';
}

function highlightSource(value, language) {
    return Prism.highlight(value, Prism.languages[language], language) + '\n';
}

/**
 * Build the standalone document rendered inside a preview iframe.
 * The example markup is embedded in `#stage`; the inline bootstrap
 * loads the component bundle, reports load/runtime errors into
 * `#errors`/`#error-log`, and flips `#status[data-state]` through
 * loading/loaded/empty/error. `srcdoc` inherits the parent page URL
 * as its base, so the relative asset paths resolve both at the site
 * root and under a `/lattice/` prefix.
 */
function buildPreviewDocument({ component, exampleId, markup }) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${COMPONENT_STYLESHEET}">
<title>Live ${component} example: ${exampleId}</title>
</head>
<body>
<div id="status" data-state="loading">Loading preview…</div>
<div id="stage">${markup}</div>
<div id="errors" hidden><pre id="error-log"></pre></div>
<script>
(function () {
    var statusEl = document.getElementById('status');
    var stageEl = document.getElementById('stage');
    var errorsEl = document.getElementById('errors');
    var logEl = document.getElementById('error-log');

    function setState(state, text) {
        statusEl.setAttribute('data-state', state);
        if (text != null) statusEl.textContent = text;
    }

    function report(message) {
        logEl.textContent += message + '\\n';
        errorsEl.hidden = false;
    }

    window.addEventListener('error', function (event) {
        report(event.message || 'Unknown error');
    });
    window.addEventListener('unhandledrejection', function (event) {
        var reason = event.reason;
        report((reason && reason.message) || String(reason));
    });

    function render() {
        if (stageEl.innerHTML.trim() === '') {
            stageEl.innerHTML = '';
            errorsEl.hidden = true;
            setState('empty', 'Empty preview');
            return;
        }
        setState('loaded', 'Preview ready');
    }

    var library = document.createElement('script');
    library.src = '${COMPONENT_SCRIPT}';
    library.onload = render;
    library.onerror = function () {
        setState('error', 'Preview unavailable');
        report('Could not load the library bundle');
    };
    document.head.appendChild(library);
})();
<\/script>
</body>
</html>`;
}

async function copyText(value) {
    try {
        await navigator.clipboard.writeText(value);
        return;
    } catch {
        // Clipboard API unavailable (e.g. insecure context): fall back below.
    }
    const fallback = document.createElement('textarea');
    fallback.value = value;
    document.body.appendChild(fallback);
    fallback.select();
    try {
        document.execCommand('copy');
    } catch {
        // Best effort; the static snippet stays visible for manual copying.
    }
    fallback.remove();
}

function setupStaticCopy(scope) {
    for (const panel of scope.querySelectorAll('.code-panel')) {
        const button = panel.querySelector('.copy');
        const code = panel.querySelector('code');
        if (!button || !code || button.dataset.wired) continue;
        button.dataset.wired = 'true';
        button.addEventListener('click', () => {
            copyText(code.textContent);
        });
    }
}

function setupExample(example) {
    const exampleId = example.id;
    const component = example.dataset.playground;
    const iframe = example.querySelector('iframe');
    const sourcePanel = example.querySelector('.code-panel');
    const sourceCode = sourcePanel?.querySelector('code');
    if (!exampleId || !iframe || !sourceCode) return;

    const language = getExampleLanguage(sourceCode);
    const initialMarkup = sourceCode.textContent;

    const editor = document.createElement('div');
    editor.className = 'code-editor';

    const textarea = document.createElement('textarea');
    textarea.id = `${exampleId}-markup`;
    textarea.value = initialMarkup;
    textarea.setAttribute('spellcheck', 'false');
    textarea.setAttribute('wrap', 'off');
    textarea.rows = Math.min(20, Math.max(6, initialMarkup.split('\n').length + 1));

    const highlight = document.createElement('div');
    highlight.className = 'editor-highlight';
    const highlightPre = document.createElement('pre');
    highlightPre.setAttribute('aria-hidden', 'true');
    const highlightCode = document.createElement('code');
    highlightCode.className = `language-${language}`;
    highlightCode.innerHTML = highlightSource(initialMarkup, language);
    highlightPre.appendChild(highlightCode);
    highlight.appendChild(highlightPre);

    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'copy';
    copyButton.textContent = 'Copy';
    copyButton.addEventListener('click', () => {
        copyText(textarea.value);
    });

    const resetButton = document.createElement('button');
    resetButton.type = 'button';
    resetButton.className = 'reset-example';
    resetButton.textContent = 'Reset';

    let timer = null;
    let isComposing = false;

    function renderPreview() {
        iframe.setAttribute(
            'srcdoc',
            buildPreviewDocument({ component, exampleId, markup: textarea.value })
        );
        iframe.hidden = false;
        iframe.style.width = '100%';
        iframe.style.minHeight = '16rem';
    }

    function cancelPending() {
        if (timer !== null) {
            clearTimeout(timer);
            timer = null;
        }
    }

    function schedulePreview() {
        cancelPending();
        timer = setTimeout(() => {
            timer = null;
            renderPreview();
        }, DEBOUNCE_MS);
    }

    textarea.addEventListener('input', () => {
        highlightCode.innerHTML = highlightSource(textarea.value, language);
        // IME composition must not publish partial text.
        if (isComposing) {
            cancelPending();
            return;
        }
        schedulePreview();
    });
    textarea.addEventListener('compositionstart', () => {
        isComposing = true;
        cancelPending();
    });
    textarea.addEventListener('compositionend', () => {
        isComposing = false;
        schedulePreview();
    });

    resetButton.addEventListener('click', () => {
        cancelPending();
        textarea.value = initialMarkup;
        highlightCode.innerHTML = highlightSource(initialMarkup, language);
        renderPreview();
    });

    // The editor replaces the static panel; the static snippet stays in
    // place for no-JavaScript readers since this only runs with JS.
    editor.append(textarea, highlight, copyButton, resetButton);
    sourcePanel.replaceWith(editor);

    // Previews render lazily so guide pages never fetch the bundle.
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    observer.disconnect();
                    renderPreview();
                }
            }
        });
        observer.observe(example);
    } else {
        renderPreview();
    }
}

function setupDocs() {
    setupStaticCopy(document);
    for (const example of document.querySelectorAll('[data-playground]')) {
        setupExample(example);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupDocs);
} else {
    setupDocs();
}
