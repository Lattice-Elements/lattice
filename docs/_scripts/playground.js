import { CodeJar } from 'codejar';
import hljs from 'highlight.js/lib/core';
import xml from 'highlight.js/lib/languages/xml';
import javascript from 'highlight.js/lib/languages/javascript';
import css from 'highlight.js/lib/languages/css';
import { copyText } from './clipboard.js';
import { escapeHtml, renderPreviewShell } from './html.js';

hljs.registerLanguage('xml', xml);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('css', css);

const DEBOUNCE_MS = 400;

function highlightEditor(editor) {
    editor.innerHTML = hljs.highlight(editor.textContent, { language: 'xml' }).value;
}

export class Playground extends HTMLElement {
    connectedCallback() {
        if (this.dataset.upgraded === 'true') return;
        this.dataset.upgraded = 'true';

        const sourceCode = this.querySelector('.code-panel code');
        if (!this.id || !sourceCode) return;

        this.initialMarkup = sourceCode.textContent;
        this.timer = null;
        this.isComposing = false;
        this.previewReady = new Promise((resolve) => {
            this.resolveReady = resolve;
        });

        this.render();
        this.bind();
        this.renderPreview();
    }

    disconnectedCallback() {
        this.cancelPending();
    }

    get previewStage() {
        return this.querySelector('.preview-stage');
    }

    get previewElement() {
        return this.querySelector('.component-preview');
    }

    get editor() {
        return this.querySelector(`#${CSS.escape(this.id)}-markup`);
    }

    get toggle() {
        return this.querySelector('.source-toggle');
    }

    get toggleIcon() {
        return this.toggle.querySelector('ltc-icon');
    }

    get copyButton() {
        return this.querySelector('.copy-button');
    }

    get resetButton() {
        return this.querySelector('.reset-button');
    }

    get sourceContainer() {
        return this.querySelector('.source-container');
    }

    get actions() {
        return this.querySelector('.source-actions');
    }

    render() {
        // The editor replaces the static panel; the static snippet stays in
        // place for no-JavaScript readers since this only runs with JS.
        this.innerHTML = (
            renderPreviewShell({
                component: this.dataset.playground || 'unknown',
                exampleId: this.id,
            })
            + `<ltc-button class="source-toggle"
                aria-expanded="false"
                aria-controls="${this.id}-source"
            >Source<ltc-icon data-slot="suffix" name="chevron-down"
                aria-hidden="true"></ltc-icon></ltc-button>
            <div class="source-container" id="${this.id}-source" hidden>
                <div id="${this.id}-markup" class="codejar-editor hljs"
                    spellcheck="false">
                    ${escapeHtml(this.initialMarkup)}
                </div>
                <ltc-button-group class="source-actions">
                    <ltc-button class="copy-button">Copy</ltc-button>
                    <ltc-button class="reset-button">Reset</ltc-button>
                </ltc-button-group>
            </div>`
        );
    }

    bind() {
        this.jar = CodeJar(this.editor, highlightEditor, {
            tab: '\t',
            spellcheck: false,
            addClosing: true,
        });
        this.jar.updateCode(this.initialMarkup, false);

        this.jar.onUpdate(() => this.handleUpdate());
        this.editor.addEventListener('input', () => this.handleUpdate());
        this.editor.addEventListener('compositionstart', () => this.onCompositionStart());
        this.editor.addEventListener('compositionend', () => this.onCompositionEnd());
        this.copyButton.addEventListener('click', () => this.onCopy());
        this.resetButton.addEventListener('click', () => this.onReset());
        this.toggle.addEventListener('click', () => this.onToggle());
    }

    renderPreview() {
        this.previewStage.innerHTML = this.jar.toString();
        // Scripts parsed through innerHTML are inert. Reinsert trusted inline
        // classic scripts in an isolated scope so rerenders and neighboring
        // previews cannot redeclare each other's top-level bindings.
        for (const inertScript of this.previewStage.querySelectorAll('script')) {
            const type = inertScript.getAttribute('type')?.trim().toLowerCase();
            const isClassic = !type
                || type === 'text/javascript'
                || type === 'application/javascript';
            if (inertScript.hasAttribute('src') || !isClassic) continue;

            const script = document.createElement('script');
            for (const { name, value } of inertScript.attributes)
                script.setAttribute(name, value);
            script.textContent = `(() => {\n${inertScript.textContent}\n})();`;
            inertScript.replaceWith(script);
        }
        this.resolveReady?.();
        this.resolveReady = null;
    }

    setExpanded(open) {
        this.sourceContainer.hidden = !open;
        this.toggle.setAttribute('aria-expanded', String(open));
        this.toggleIcon.name = open ? 'chevron-up' : 'chevron-down';
        if (open) return this.actions.prepend(this.toggle);
        this.previewElement.after(this.toggle);
    }

    cancelPending() {
        if (this.timer === null) return;
        clearTimeout(this.timer);
        this.timer = null;
    }

    schedulePreview() {
        this.cancelPending();
        this.timer = setTimeout(() => {
            this.timer = null;
            this.renderPreview();
        }, DEBOUNCE_MS);
    }

    handleUpdate() {
        if (this.isComposing) {
            this.cancelPending();
            return;
        }
        this.schedulePreview();
    }

    onCompositionStart() {
        this.isComposing = true;
        this.cancelPending();
    }

    onCompositionEnd() {
        this.isComposing = false;
        this.schedulePreview();
    }

    onCopy() {
        copyText(this.jar.toString());
    }

    onReset() {
        this.cancelPending();
        this.jar.updateCode(this.initialMarkup);
        this.renderPreview();
    }

    onToggle() {
        this.setExpanded(this.sourceContainer.hidden);
    }
}

if (!customElements.get('ltc-playground'))
    customElements.define('ltc-playground', Playground);
