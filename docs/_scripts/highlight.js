import './playground.js';
import { copyText } from './clipboard.js';

const COPY_FEEDBACK_MS = 1800;

function showCopied(button) {
    button.textContent = 'Copied';
    window.clearTimeout(Number(button.dataset.copyTimer));
    const timer = window.setTimeout(() => {
        button.textContent = 'Copy';
    }, COPY_FEEDBACK_MS);
    button.dataset.copyTimer = String(timer);
}

function setupStaticCopy(scope) {
    for (const panel of scope.querySelectorAll('.code-panel')) {
        const button = panel.querySelector('.copy');
        const code = panel.querySelector('code');
        if (!button || !code || button.dataset.wired) continue;
        button.dataset.wired = 'true';
        button.addEventListener('click', async () => {
            await copyText(code.textContent);
            showCopied(button);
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
