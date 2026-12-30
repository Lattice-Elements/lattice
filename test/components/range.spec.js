import LatticeComponent from '../../src/core/LatticeComponent.js';
import RangePresenter from '../../src/components/range/RangePresenter.js';
import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';
import typographyStyles from '../../src/theme/typography.css';

describe('ltc-range', () => {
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
        container.style.width = '400px';
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    function controlOf(el) {
        return el.querySelector('input[type="range"]');
    }

    function boxOf(el) {
        return el.querySelector(':scope > .ltc-range-box');
    }

    function tooltipOf(el) {
        return boxOf(el).querySelector(':scope > output');
    }

    function fractionOf(el) {
        return Number(boxOf(el).style.getPropertyValue('--ltc-range-fraction'));
    }

    function slide(el, value) {
        controlOf(el).value = value;
        controlOf(el).dispatchEvent(new Event('input', { bubbles: true }));
    }

    function nextFrame() {
        return new Promise(resolve => {
            requestAnimationFrame(resolve);
        });
    }

    it('builds a label, the slider, reference labels, and help text in order', () => {
        const el = mount(`<ltc-range id="volume" label="Volume">
            <span data-slot="reference">Quiet</span>
            <span data-slot="reference">Loud</span>
            <span data-slot="help-text">Output level</span>
        </ltc-range>`);
        const [label, box, references, help] = el.children;
        const control = controlOf(el);

        expect(el.children.length).toBe(4);
        expect(label.textContent).toBe('Volume');
        expect(label.htmlFor).toBe('volume-control');
        expect(control.labels[0]).toBe(label);
        expect(box.firstElementChild).toBe(control);
        expect([...references.children].map(node => node.textContent))
            .toEqual(['Quiet', 'Loud']);
        expect(help.textContent).toBe('Output level');
        expect(control.getAttribute('aria-describedby')).toBe(help.id);
    });

    it('omits the reference row and an empty label', () => {
        const el = mount('<ltc-range></ltc-range>');

        expect(el.querySelector('.ltc-range-references')).toBeNull();
        expect(el.querySelector(':scope > label')).toBeNull();
    });

    it('defaults to 0 within 0 to 100 in steps of 1 with a top tooltip', () => {
        const el = mount('<ltc-range></ltc-range>');

        expect(el.value).toBe(0);
        expect(el.min).toBe(0);
        expect(el.max).toBe(100);
        expect(el.step).toBe(1);
        expect(el.tooltip).toBe('top');
        expect(el.size).toBe('medium');
        expect(fractionOf(el)).toBe(0);
    });

    it('reads min, max, step, and value as numbers', () => {
        const el = mount('<ltc-range min="96" max="384" step="32" value="160"></ltc-range>');
        const control = controlOf(el);

        expect(el.min).toBe(96);
        expect(el.max).toBe(384);
        expect(el.step).toBe(32);
        expect(el.value).toBe(160);
        expect(fractionOf(el)).toBeCloseTo(64 / 288, 5);
        el.max = 200;
        expect(control.max).toBe('200');
        expect(fractionOf(el)).toBeCloseTo(64 / 104, 5);
        el.removeAttribute('max');
        expect(el.max).toBe(100);
        expect(control.hasAttribute('max')).toBeFalse();
    });

    it('snaps values to the step and keeps them within bounds', () => {
        const el = mount('<ltc-range min="0" max="10" step="2"></ltc-range>');

        el.value = 5;
        expect([4, 6]).toContain(el.value);
        el.value = 50;
        expect(el.value).toBe(10);
        expect(fractionOf(el)).toBe(1);
    });

    it('updates the fill as the user slides', () => {
        const el = mount('<ltc-range value="10"></ltc-range>');
        slide(el, 75);

        expect(el.value).toBe(75);
        expect(fractionOf(el)).toBe(0.75);
    });

    it('resolves the track fill on the slider from its value', () => {
        const el = mount('<ltc-range value="35"></ltc-range>');
        const fill = getComputedStyle(controlOf(el)).getPropertyValue('--ltc-range-fill-end');

        expect(fill).toContain('0.35');
    });

    it('steps up and down', () => {
        const el = mount('<ltc-range value="50" step="5"></ltc-range>');

        el.stepUp();
        expect(el.value).toBe(55);
        expect(fractionOf(el)).toBe(0.55);
        el.stepDown();
        el.stepDown();
        expect(el.value).toBe(45);
    });

    it('submits its value and restores the default value on form reset', async () => {
        const form = mount(`<form>
            <ltc-range name="volume" value="35"></ltc-range>
        </form>`);
        const el = form.querySelector('ltc-range');
        slide(el, 80);

        expect(new FormData(form).get('volume')).toBe('80');
        form.reset();
        await Promise.resolve();
        expect(el.value).toBe(35);
        expect(fractionOf(el)).toBe(0.35);
    });

    it('sets the reset default through defaultValue', async () => {
        const form = mount('<form><ltc-range name="volume"></ltc-range></form>');
        const el = form.querySelector('ltc-range');

        el.defaultValue = 40;
        expect(el.defaultValue).toBe(40);
        expect(el.value).toBe(40);
        expect(fractionOf(el)).toBe(0.4);
        slide(el, 90);
        form.reset();
        await Promise.resolve();
        expect(el.value).toBe(40);
        expect(fractionOf(el)).toBe(0.4);
    });

    it('creates the tooltip on first focus and formats its value', () => {
        const el = mount('<ltc-range value="40"></ltc-range>');

        expect(tooltipOf(el)).toBeNull();
        el.focus();
        expect(tooltipOf(el).textContent).toBe('40');
        expect(tooltipOf(el).getAttribute('aria-hidden')).toBe('true');
        el.tooltipFormatter = value => `${value}%`;
        expect(tooltipOf(el).textContent).toBe('40%');
        slide(el, 60);
        expect(tooltipOf(el).textContent).toBe('60%');
    });

    it('keeps the tooltip out of a text selection that spans the range', () => {
        const el = mount('<ltc-range label="Volume" value="47"></ltc-range>');
        el.focus();
        getSelection().selectAllChildren(el.parentElement);

        expect(getSelection().toString()).toContain('Volume');
        expect(getSelection().toString()).not.toContain('47');
        getSelection().removeAllRanges();
    });

    it('never creates a tooltip when tooltip is none', () => {
        const el = mount('<ltc-range tooltip="none"></ltc-range>');

        el.focus();
        controlOf(el).dispatchEvent(new PointerEvent('pointerdown'));
        expect(tooltipOf(el)).toBeNull();
    });

    it('centres the tooltip over the thumb at both ends', () => {
        const el = mount('<ltc-range value="0"></ltc-range>');
        el.focus();
        const thumb = controlOf(el).getBoundingClientRect().height;
        const centre = () => {
            const rect = tooltipOf(el).getBoundingClientRect();
            return rect.left + rect.width / 2;
        };
        const box = boxOf(el).getBoundingClientRect();
        const atStart = centre();
        el.value = 100;
        const atEnd = centre();

        expect(atStart).toBeCloseTo(box.left + thumb / 2, 0);
        expect(atEnd).toBeCloseTo(box.right - thumb / 2, 0);
        expect(tooltipOf(el).getBoundingClientRect().bottom).toBeLessThan(box.top);
    });

    it('builds once across reconnects', async () => {
        const el = mount(`<ltc-range label="Volume">
            <span data-slot="reference">Low</span>
            <span data-slot="help-text">Help</span>
        </ltc-range>`);
        el.remove();
        container.append(el);
        await nextFrame();

        expect(el.querySelectorAll('input').length).toBe(1);
        expect(el.querySelectorAll('.ltc-range-references').length).toBe(1);
        expect(el.children.length).toBe(4);
    });

    it('replays properties assigned before custom-element upgrade', () => {
        const tag = 'ltc-test-range-replay';
        const el = document.createElement(tag);
        el.value = 160;
        el.max = 384;
        el.min = 96;
        el.step = 32;
        el.label = 'Thumbnail size';
        customElements.define(tag, class extends LatticeComponent.present(
            RangePresenter
        ) {});
        container = document.createElement('div');
        container.append(el);
        document.body.append(container);

        expect(el.value).toBe(160);
        expect(el.max).toBe(384);
        expect(el.querySelector(':scope > label').textContent).toBe('Thumbnail size');
        expect(fractionOf(el)).toBeCloseTo(64 / 288, 5);
    });

    it('forwards count to stepUp and stepDown', () => {
        const el = mount('<ltc-range min="0" max="100" step="5" value="20"></ltc-range>');

        el.stepUp(3);
        expect(el.value).toBe(35);
        el.stepDown(2);
        expect(el.value).toBe(25);
    });
});
