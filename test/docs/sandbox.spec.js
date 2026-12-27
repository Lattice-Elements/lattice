import { Playground } from '../../docs/_scripts/playground.js';
import { escapeHtml, renderPreviewShell } from '../../docs/_scripts/html.js';
import { renderCodePanel } from '../../tasks/docs/templates/codePanel.js';

if (!customElements.get('stub-gizmo')) {
    customElements.define('stub-gizmo', class extends HTMLElement {
        connectedCallback() {
            if (this.dataset.stubReady) return;
            this.dataset.stubReady = 'true';
            const box = document.createElement('div');
            box.className = 'stub-box';
            box.textContent = 'stub gizmo';
            this.append(box);
        }
    });
}

describe('<ltc-playground>', () => {
    let hosts;
    let clockInstalled;

    const DEFAULT_MARKUP = '<stub-gizmo></stub-gizmo>';

    beforeEach(() => {
        hosts = [];
        clockInstalled = false;
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
        hosts = [];
        if (clockInstalled) {
            uninstallClock();
            clockInstalled = false;
        }
    });

    function installClock() {
        jasmine.clock().install();
        clockInstalled = true;
    }

    function uninstallClock() {
        jasmine.clock().uninstall();
        clockInstalled = false;
    }

    function mount({ id, markup } = {}) {
        const el = document.createElement('ltc-playground');
        el.className = 'example';
        el.dataset.playground = 'stub';
        id = id || `playground-${hosts.length}`;
        el.id = id;
        // Build the pre-upgrade DOM from the same templates as the docs
        // build, so fixture drift is impossible by construction. The
        // <ltc-playground> reads its initial markup from `.code-panel code`
        // (see ../../docs/_scripts/playground.js); escaping round-trips, so
        // its text content equals the source markup.
        const source = markup ?? DEFAULT_MARKUP;
        el.innerHTML
            = renderPreviewShell({ component: 'stub', exampleId: id })
            + renderCodePanel({ language: 'html', label: 'HTML', highlightedCode: escapeHtml(source) });
        document.body.append(el);
        hosts.push(el);
        return el;
    }

    function editorOf(el) {
        return el.querySelector(`#${CSS.escape(el.id)}-markup`);
    }

    function stageOf(el) {
        return el.querySelector('.preview-stage');
    }

    function setEditorText(editor, markup) {
        editor.textContent = markup;
        editor.dispatchEvent(new Event('input', { bubbles: true }));
    }

    it('registers the custom element', () => {
        expect(customElements.get('ltc-playground')).toBe(Playground);
    });

    it('upgrades the static panel into a collapsed source card', () => {
        const el = mount({ markup: DEFAULT_MARKUP });
        const stage = stageOf(el);

        expect(el.querySelector('.code-panel')).toBeNull();
        expect(stage).not.toBeNull();
        expect(stage.innerHTML).toContain('stub-gizmo');

        const toggle = el.querySelector('.source-toggle');
        expect(toggle.textContent).toContain('Source');
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
        expect(toggle.getAttribute('aria-controls')).toBe(`${el.id}-source`);
        expect(el.querySelector('.component-preview').nextElementSibling).toBe(toggle);

        const container = el.querySelector('.source-container');
        expect(container.hidden).toBeTrue();

        const editor = editorOf(el);
        expect(editor.classList.contains('codejar-editor')).toBeTrue();
        expect(editor.textContent).toBe(DEFAULT_MARKUP);
        expect(editor.querySelector('.hljs-tag')).not.toBeNull();
    });

    it('moves the toggle into the action row when expanded', () => {
        const el = mount({});
        const toggle = el.querySelector('.source-toggle');
        const actions = el.querySelector('.source-actions');

        toggle.click();
        expect(toggle.textContent).toContain('Source');
        expect(toggle.getAttribute('aria-expanded')).toBe('true');
        expect(el.querySelector('.source-container').hidden).toBeFalse();
        expect(actions.firstElementChild).toBe(toggle);
        expect([...actions.children].map(node => node.className))
            .toEqual([
                'source-toggle ltc-button',
                'copy-button ltc-button',
                'reset-button ltc-button',
            ]);

        toggle.click();
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
        expect(el.querySelector('.source-container').hidden).toBeTrue();
        expect(el.querySelector('.component-preview').nextElementSibling).toBe(toggle);
    });

    it('renders the stub component in the same document', async () => {
        const el = mount({});
        await el.previewReady;
        const stage = stageOf(el);
        expect(stage.querySelector('stub-gizmo')).not.toBeNull();
        expect(stage.querySelector('.stub-box')).not.toBeNull();
        expect(el.querySelector('iframe')).toBeNull();
    });

    it('executes inline classic scripts on render and reset', async () => {
        const markup = `<span class="script-result"></span>
            <script>
                const result = document.currentScript.previousElementSibling;
                result.textContent = 'executed';
            <\/script>`;
        const el = mount({ markup });
        await el.previewReady;

        expect(stageOf(el).querySelector('.script-result').textContent).toBe('executed');

        installClock();
        setEditorText(editorOf(el), '<span class="script-result">changed</span>');
        jasmine.clock().tick(500);
        expect(stageOf(el).querySelector('.script-result').textContent).toBe('changed');

        el.querySelector('.reset-button').click();
        uninstallClock();
        expect(stageOf(el).querySelector('.script-result').textContent).toBe('executed');
    });

    it('isolates declarations between previews', async () => {
        const markup = `<span class="script-result"></span>
            <script>
                const result = document.currentScript.previousElementSibling;
                result.textContent = 'executed';
            <\/script>`;
        const first = mount({ markup });
        const second = mount({ markup });
        await Promise.all([first.previewReady, second.previewReady]);

        expect(stageOf(first).querySelector('.script-result').textContent).toBe('executed');
        expect(stageOf(second).querySelector('.script-result').textContent).toBe('executed');
    });

    it('executes inline module scripts in their own scope', async () => {
        const markup = `<span class="module-result"></span>
            <script type="module">
                const event = new Event('playground-module-ran');
                dispatchEvent(event);
            <\/script>`;
        let runs = 0;
        const bothRan = new Promise(resolve => {
            addEventListener('playground-module-ran', function count() {
                if (++runs < 2) return;
                removeEventListener('playground-module-ran', count);
                resolve();
            });
        });
        const first = mount({ markup });
        const second = mount({ markup });
        await bothRan;

        expect(runs).toBe(2);
        expect(stageOf(first).querySelector('script').type).toBe('module');
        expect(stageOf(second).querySelector('script').type).toBe('module');
    });

    it('debounces edits instead of rendering every keystroke', async () => {
        const el = mount({});
        await el.previewReady;
        const stage = stageOf(el);
        const rendered = stage.innerHTML;

        installClock();
        setEditorText(editorOf(el), '<stub-gizmo>edited</stub-gizmo>');
        jasmine.clock().tick(399);
        expect(stage.innerHTML).toBe(rendered);
        jasmine.clock().tick(1);
        expect(stage.innerHTML).not.toBe(rendered);
        expect(stage.querySelector('stub-gizmo').textContent).toContain('edited');
        uninstallClock();
    });

    it('keeps previews independent of each other', async () => {
        const first = mount({ id: 'playground-first' });
        const second = mount({ id: 'playground-second' });
        await Promise.all([first.previewReady, second.previewReady]);
        const secondRendered = stageOf(second).innerHTML;

        installClock();
        setEditorText(editorOf(first), '<stub-gizmo>first only</stub-gizmo>');
        jasmine.clock().tick(500);
        expect(stageOf(first).querySelector('stub-gizmo').textContent)
            .toContain('first only');
        expect(stageOf(second).innerHTML).toBe(secondRendered);
        uninstallClock();
    });

    it('keeps editor focus across debounced renders', async () => {
        const el = mount({});
        await el.previewReady;
        const editor = editorOf(el);
        // The editor lives in the collapsed container until expanded,
        // and hidden elements cannot take focus.
        el.querySelector('.source-toggle').click();
        editor.focus();

        installClock();
        setEditorText(editor, '<stub-gizmo>focused</stub-gizmo>');
        jasmine.clock().tick(500);
        uninstallClock();

        expect(document.activeElement).toBe(editor);
    });

    it('copies the current editor source', async () => {
        if (!navigator.clipboard?.writeText) pending('Clipboard API unavailable');
        const el = mount({});
        const spy = spyOn(navigator.clipboard, 'writeText').and.resolveTo();
        setEditorText(editorOf(el), '<stub-gizmo>copied</stub-gizmo>');
        el.querySelector('.copy-button').click();
        expect(spy).toHaveBeenCalledWith('<stub-gizmo>copied</stub-gizmo>');
    });

    it('holds preview updates during IME composition', async () => {
        const el = mount({});
        await el.previewReady;
        const stage = stageOf(el);
        const editor = editorOf(el);
        const rendered = stage.innerHTML;

        installClock();
        editor.dispatchEvent(new Event('compositionstart'));
        setEditorText(editor, '<stub-gizmo>composed</stub-gizmo>');
        jasmine.clock().tick(800);
        expect(stage.innerHTML).toBe(rendered);
        editor.dispatchEvent(new Event('compositionend'));
        jasmine.clock().tick(500);
        expect(stage.querySelector('stub-gizmo').textContent).toContain('composed');
        uninstallClock();
    });

    it('restores the initial markup on reset', async () => {
        const el = mount({});
        await el.previewReady;
        const stage = stageOf(el);

        installClock();
        setEditorText(editorOf(el), '<stub-gizmo>changed</stub-gizmo>');
        jasmine.clock().tick(500);
        expect(stage.querySelector('stub-gizmo').textContent).toContain('changed');

        el.querySelector('.reset-button').click();
        uninstallClock();
        expect(editorOf(el).textContent).toBe(DEFAULT_MARKUP);
        expect(stage.querySelector('stub-gizmo')).not.toBeNull();
        expect(stage.querySelector('stub-gizmo').textContent).not.toContain('changed');
    });

    it('renders preview markup in the same document without an iframe', async () => {
        const el = mount({
            markup: '<stub-gizmo>same document</stub-gizmo>',
        });
        await el.previewReady;
        expect(el.querySelector('iframe')).toBeNull();
        expect(stageOf(el).querySelector('stub-gizmo').textContent).toContain('same document');
        expect(stageOf(el).getRootNode()).toBe(document);
    });
});
