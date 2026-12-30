import LatticeComponent from '../../src/core/LatticeComponent.js';
import TextareaPresenter from '../../src/components/textarea/TextareaPresenter.js';
import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';
import typographyStyles from '../../src/theme/typography.css';

describe('ltc-textarea', () => {
    let container;
    let style;

    beforeAll(() => {
        style = document.createElement('style');
        style.textContent = [geometryStyles, typographyStyles].join('\n');
        document.head.append(style);
    });

    afterAll(() => style.remove());

    afterEach(() => container?.remove());

    function mount(markup) {
        container = document.createElement('div');
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    function controlOf(el) {
        return el.querySelector(':scope > textarea');
    }

    function labelOf(el) {
        return el.querySelector(':scope > label');
    }

    function nextFrame() {
        return new Promise(resolve => {
            requestAnimationFrame(resolve);
        });
    }

    it('draws placeholder text in the shared placeholder color', () => {
        const el = mount('<ltc-textarea placeholder="Search"></ltc-textarea>');
        el.style.setProperty('--ltc-color-neutral-500', 'rgb(1, 2, 3)');
        const style = getComputedStyle(el.querySelector('textarea'), '::placeholder');
        expect(style.color).toBe('rgb(1, 2, 3)');
    });

    it('builds a label, a textarea, and help text in order', () => {
        const el = mount(`<ltc-textarea id="notes" label="Notes">
            <span data-slot="help-text">Visible to the team.</span>
        </ltc-textarea>`);
        const control = controlOf(el);
        const label = labelOf(el);
        const help = el.querySelector('[data-slot="help-text"]');

        expect([...el.children]).toEqual([label, control, help]);
        expect(label.textContent).toBe('Notes');
        expect(label.htmlFor).toBe(control.id);
        expect(control.id).toBe('notes-control');
        expect(control.getAttribute('aria-describedby')).toBe(help.id);
        expect(control.labels[0]).toBe(label);
    });

    it('accepts slotted label content and leaves out an empty label', () => {
        const el = mount(`<ltc-textarea>
            <span data-slot="label">Bio <em>(optional)</em></span>
        </ltc-textarea>`);
        const label = labelOf(el);
        const empty = mount('<ltc-textarea></ltc-textarea>');

        expect(label.textContent.trim()).toBe('Bio (optional)');
        expect(labelOf(empty)).toBeNull();
        empty.label = 'Summary';
        expect(labelOf(empty).textContent).toBe('Summary');
        expect(empty.firstElementChild).toBe(labelOf(empty));
        expect(empty.getAttribute('label')).toBe('Summary');
        empty.label = '';
        expect(labelOf(empty)).toBeNull();
    });

    it('defaults to four rows, vertical resizing, and the standard variant', () => {
        const el = mount('<ltc-textarea></ltc-textarea>');

        expect(el.rows).toBe(4);
        expect(controlOf(el).rows).toBe(4);
        expect(el.resize).toBe('vertical');
        expect(el.variant).toBe('standard');
        expect(el.size).toBe('medium');
        expect(getComputedStyle(controlOf(el)).resize).toBe('vertical');
    });

    it('forwards rows and resize modes', () => {
        const el = mount('<ltc-textarea rows="2" resize="none"></ltc-textarea>');
        const control = controlOf(el);

        expect(el.rows).toBe(2);
        expect(control.rows).toBe(2);
        expect(getComputedStyle(control).resize).toBe('none');
        el.rows = 6;
        el.resize = 'both';
        expect(control.rows).toBe(6);
        expect(el.getAttribute('resize')).toBe('both');
        expect(getComputedStyle(control).resize).toBe('both');
        el.removeAttribute('rows');
        expect(el.rows).toBe(4);
    });

    it('grows to fit its content in auto mode, never below its rows', () => {
        const el = mount('<ltc-textarea resize="auto" rows="2"></ltc-textarea>');
        const control = controlOf(el);
        const twoRows = control.getBoundingClientRect().height;
        control.value = 'one\ntwo\nthree\nfour\nfive';
        const fiveRows = control.getBoundingClientRect().height;
        control.value = '';
        const empty = control.getBoundingClientRect().height;
        const lineHeight = parseFloat(getComputedStyle(control).lineHeight);

        expect(getComputedStyle(control).resize).toBe('none');
        expect(fiveRows - twoRows).toBeCloseTo(3 * lineHeight, 0);
        expect(empty).toBeCloseTo(twoRows, 0);
    });

    it('keeps the default four rows as the minimum height in auto mode', () => {
        const auto = mount(`<div>
            <ltc-textarea resize="auto"></ltc-textarea>
            <ltc-textarea resize="none"></ltc-textarea>
        </div>`);
        const [grown, fixed] = auto.querySelectorAll('textarea');

        expect(getComputedStyle(grown).fieldSizing).toBe('content');
        expect(grown.getBoundingClientRect().height)
            .toBeCloseTo(fixed.getBoundingClientRect().height, 0);
    });

    it('sets the default value from the value attribute so form reset restores it', () => {
        const form = mount(`<form>
            <ltc-textarea name="notes" value="Draft"></ltc-textarea>
        </form>`);
        const el = form.querySelector('ltc-textarea');
        const control = controlOf(el);

        expect(el.value).toBe('Draft');
        expect(control.defaultValue).toBe('Draft');
        el.value = 'Edited';
        expect(new FormData(form).get('notes')).toBe('Edited');
        form.reset();
        expect(el.value).toBe('Draft');
        el.setAttribute('value', 'Revised');
        expect(el.value).toBe('Revised');
    });

    it('forwards field attributes to the native textarea', () => {
        const el = mount(`<ltc-textarea name="bio" placeholder="About you" maxlength="200"
            minlength="10" required readonly autocomplete="off" inputmode="text"
            enterkeyhint="done" autocapitalize="sentences" autocorrect="on"
        ></ltc-textarea>`);
        const control = controlOf(el);

        expect(control.name).toBe('bio');
        expect(control.placeholder).toBe('About you');
        expect(control.maxLength).toBe(200);
        expect(control.minLength).toBe(10);
        expect(control.required).toBeTrue();
        expect(control.readOnly).toBeTrue();
        expect(control.getAttribute('autocomplete')).toBe('off');
        expect(control.getAttribute('inputmode')).toBe('text');
        expect(control.getAttribute('enterkeyhint')).toBe('done');
        expect(control.getAttribute('autocapitalize')).toBe('sentences');
        expect(control.getAttribute('autocorrect')).toBe('on');
        el.readonly = false;
        el.disabled = true;
        expect(control.readOnly).toBeFalse();
        expect(control.disabled).toBeTrue();
    });

    it('forwards spellcheck to the native textarea', () => {
        const el = mount('<ltc-textarea spellcheck="false"></ltc-textarea>');

        expect(controlOf(el).getAttribute('spellcheck')).toBe('false');
        expect(el.spellcheck).toBeFalse();
        expect(controlOf(el).spellcheck).toBeFalse();
        el.spellcheck = true;
        expect(controlOf(el).getAttribute('spellcheck')).toBe('true');
        expect(controlOf(el).spellcheck).toBeTrue();
    });

    it('sets the reset default through defaultValue', () => {
        const form = mount('<form><ltc-textarea name="notes"></ltc-textarea></form>');
        const el = form.querySelector('ltc-textarea');

        el.defaultValue = 'Draft';
        expect(controlOf(el).defaultValue).toBe('Draft');
        expect(el.value).toBe('Draft');
        el.value = 'Edited';
        form.reset();
        expect(el.value).toBe('Draft');
    });

    it('proxies selection methods to the native textarea', () => {
        const el = mount('<ltc-textarea value="Hello world"></ltc-textarea>');
        const control = controlOf(el);

        el.focus();
        expect(document.activeElement).toBe(control);
        el.setSelectionRange(0, 5);
        el.setRangeText('Howdy');
        expect(el.value).toBe('Howdy world');
        el.select();
        expect(control.selectionEnd).toBe(11);
        el.blur();
        expect(document.activeElement).not.toBe(control);
    });

    it('builds once across reconnects', async () => {
        const el = mount(`<ltc-textarea label="Notes">
            <span data-slot="help-text">Help</span>
        </ltc-textarea>`);
        el.remove();
        container.append(el);
        await nextFrame();

        expect(el.querySelectorAll('textarea').length).toBe(1);
        expect(el.querySelectorAll('label').length).toBe(1);
        expect(el.children.length).toBe(3);
    });

    it('replays properties assigned before custom-element upgrade', () => {
        const tag = 'ltc-test-textarea-replay';
        const el = document.createElement(tag);
        el.label = 'Notes';
        el.value = 'before-upgrade';
        el.rows = 3;
        el.resize = 'auto';
        el.disabled = true;
        customElements.define(tag, class extends LatticeComponent.present(
            TextareaPresenter
        ) {});
        container = document.createElement('div');
        container.append(el);
        document.body.append(container);
        const control = el.querySelector('textarea');

        expect(labelOf(el).textContent).toBe('Notes');
        expect(control.value).toBe('before-upgrade');
        expect(control.rows).toBe(3);
        expect(el.getAttribute('resize')).toBe('auto');
        expect(control.disabled).toBeTrue();
    });

    it('lines the start label up with the first line of text', () => {
        const el = mount(`<ltc-textarea label="Notes" label-position="start"
            value="First line"></ltc-textarea>`);
        const label = labelOf(el).getBoundingClientRect();
        const control = controlOf(el).getBoundingClientRect();
        const padding = parseFloat(getComputedStyle(controlOf(el)).paddingTop);

        expect(label.left).toBeLessThan(control.left);
        expect(label.top).toBeGreaterThan(control.top + padding / 2);
        expect(label.top).toBeLessThan(control.top + padding * 2);
    });
});
