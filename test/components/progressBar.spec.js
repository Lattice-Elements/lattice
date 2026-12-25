import LatticeComponent from '../../src/core/LatticeComponent.js';
import ProgressBarPresenter from '../../src/components/progress-bar/ProgressBarPresenter.js';
import '../../src/all.js';

describe('ltc-progress-bar', () => {
    let container;

    afterEach(() => container?.remove());

    function mount(markup) {
        container = document.createElement('div');
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    function fill(el) {
        return getComputedStyle(el, '::before');
    }

    it('exposes a named progressbar with its value range', () => {
        const el = mount('<ltc-progress-bar value="35"></ltc-progress-bar>');

        expect(el.getAttribute('role')).toBe('progressbar');
        expect(el.getAttribute('aria-valuemin')).toBe('0');
        expect(el.getAttribute('aria-valuemax')).toBe('100');
        expect(el.getAttribute('aria-valuenow')).toBe('35');
        expect(el.getAttribute('aria-label')).toBe('Progress');
        el.label = 'Upload';
        expect(el.getAttribute('aria-label')).toBe('Upload');
        el.label = null;
        expect(el.getAttribute('aria-label')).toBe('Progress');
    });

    it('fills to its value', () => {
        const el = mount('<ltc-progress-bar value="35"></ltc-progress-bar>');

        expect(el.value).toBe(35);
        expect(fill(el).scale).toBe('0.35 1');
        el.value = 72;
        expect(el.getAttribute('value')).toBe('72');
        expect(el.getAttribute('aria-valuenow')).toBe('72');
        expect(fill(el).scale).toBe('0.72 1');
    });

    it('clamps values to the 0 to 100 range', () => {
        const el = mount('<ltc-progress-bar></ltc-progress-bar>');

        expect(el.value).toBe(0);
        el.value = 150;
        expect(el.value).toBe(100);
        expect(el.getAttribute('value')).toBe('100');
        expect(fill(el).scale).toBe('1');
        el.setAttribute('value', '-5');
        expect(el.value).toBe(0);
        expect(el.getAttribute('aria-valuenow')).toBe('0');
        el.setAttribute('value', 'half');
        expect(el.value).toBe(0);
    });

    it('fills from the right in right-to-left text', () => {
        const el = mount('<ltc-progress-bar value="35" dir="rtl"></ltc-progress-bar>');
        const { width } = el.getBoundingClientRect();

        expect(fill(el).transformOrigin).toBe(`${width}px ${el.clientHeight / 2}px`);
    });

    it('drops the value and hides the label while indeterminate', () => {
        const el = mount('<ltc-progress-bar value="35">35%</ltc-progress-bar>');
        const labelColor = getComputedStyle(el).color;

        el.indeterminate = true;
        expect(el.hasAttribute('indeterminate')).toBeTrue();
        expect(el.hasAttribute('aria-valuenow')).toBeFalse();
        expect(getComputedStyle(el).color).toBe('rgba(0, 0, 0, 0)');
        expect(fill(el).animationName).toBe('ltc-progress-bar-indeterminate');
        el.indeterminate = false;
        expect(el.getAttribute('aria-valuenow')).toBe('35');
        expect(getComputedStyle(el).color).toBe(labelColor);
    });

    it('centers its label across the whole bar', () => {
        const el = mount('<ltc-progress-bar value="10"><span>10%</span></ltc-progress-bar>');
        const bar = el.getBoundingClientRect();
        const label = el.querySelector('span').getBoundingClientRect();

        expect(Math.abs((label.left + label.right) / 2 - (bar.left + bar.right) / 2))
            .toBeLessThan(1);
    });

    it('keeps working when its text is replaced', () => {
        const el = mount('<ltc-progress-bar value="10">10%</ltc-progress-bar>');

        el.textContent = '50%';
        el.value = 50;

        expect(el.childNodes.length).toBe(1);
        expect(fill(el).scale).toBe('0.5 1');
    });

    it('colors the indicator from the color attribute', () => {
        const wrapper = mount(`<div style="--ltc-color-primary-400: rgb(1, 2, 3);
            --ltc-color-danger-400: rgb(4, 5, 6);">
            <ltc-progress-bar value="50"></ltc-progress-bar>
        </div>`);
        const el = wrapper.querySelector('ltc-progress-bar');

        expect(fill(el).backgroundColor).toBe('rgb(1, 2, 3)');
        el.setAttribute('color', 'danger');
        expect(fill(el).backgroundColor).toBe('rgb(4, 5, 6)');
        el.style.setProperty('--ltc-progress-bar-indicator-color', 'rgb(7, 8, 9)');
        expect(fill(el).backgroundColor).toBe('rgb(7, 8, 9)');
    });

    it('replays properties assigned before custom-element upgrade', () => {
        const tag = 'ltc-test-progress-bar-replay';
        const el = document.createElement(tag);
        el.value = 40;
        el.indeterminate = true;
        el.label = 'Export';
        customElements.define(tag, class extends LatticeComponent.present(
            ProgressBarPresenter
        ) {});
        container = document.createElement('div');
        container.append(el);
        document.body.append(container);

        expect(el.getAttribute('value')).toBe('40');
        expect(el.hasAttribute('aria-valuenow')).toBeFalse();
        expect(el.getAttribute('aria-label')).toBe('Export');
    });

    it('keeps its state across reconnects', () => {
        const el = mount('<ltc-progress-bar value="20">20%</ltc-progress-bar>');

        el.remove();
        el.value = 60;
        container.append(el);

        expect(el.getAttribute('aria-valuenow')).toBe('60');
        expect(el.childNodes.length).toBe(1);
        expect(fill(el).scale).toBe('0.6 1');
    });
});
