// Client-side entry point for docs live previews.
// Registers `<ltc-playground>` (see ./playground.js) and wires copy
// buttons on static code panels. Built pages are progressively enhanced:
// without JavaScript the page shows the static highlighted snippet and
// the preview div shows its initial static content.

import './playground.js';
import { copyText } from './clipboard.js';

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

function setupDocs() {
    setupStaticCopy(document);
}

function onReady(callback) {
    if (document.readyState !== 'loading') return callback();
    document.addEventListener('DOMContentLoaded', callback);
}

onReady(setupDocs);

