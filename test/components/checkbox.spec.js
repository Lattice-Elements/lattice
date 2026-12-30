import LatticeComponent from '../../src/core/LatticeComponent.js';
import LatticeCheckbox from '../../src/components/checkbox/LatticeCheckbox.js';
import CheckboxPresenter from '../../src/components/checkbox/CheckboxPresenter.js';
import darkColorStyles from '../../src/theme/colors.css';
import lightColorStyles from '../../src/theme/colors-light.css';
import darkThemeStyles from '../../src/theme/lattice-dark.css';
import lightThemeStyles from '../../src/theme/lattice-light.css';
import themeRoleStyles from '../../src/theme/theme-roles.css';
import geometryStyles from '../../src/theme/geometry.css';
import typographyStyles from '../../src/theme/typography.css';

const tag = 'ltc-test-checkbox';
if (!customElements.get(tag)) {
    class TestCheckbox extends LatticeComponent.present(CheckboxPresenter) {}
    customElements.define(tag, TestCheckbox);
}

const layoutTag = 'ltc-test-checkbox-layout';
if (!customElements.get(layoutTag)) {
    class LayoutCheckbox extends LatticeCheckbox {}
    customElements.define(layoutTag, LayoutCheckbox);
}

describe('CheckboxPresenter', () => {
    let hosts;

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
    });

    function mount(attrs = {}) {
        const el = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs))
            el.setAttribute(key, value);
        el.textContent = 'Accept';
        document.body.append(el);
        hosts.push(el);
        return el;
    }

    function controlOf(el) {
        return el.querySelector('input[type="checkbox"]');
    }

    it('defaults native boolean properties to false', () => {
        const el = mount();
        const control = controlOf(el);

        expect(el.checked).toBeFalse();
        expect(el.indeterminate).toBeFalse();
        expect(el.required).toBeFalse();
        expect(control.checked).toBeFalse();
        expect(control.indeterminate).toBeFalse();
        expect(control.required).toBeFalse();
        expect(el.presenter.state).toEqual({ built: true });
    });

    it('synchronizes checked state in both directions', () => {
        const el = mount();
        const control = controlOf(el);

        el.checked = true;
        expect(control.checked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();
        expect(el.presenter.checkIcon.isConnected).toBeTrue();

        control.checked = false;
        control.dispatchEvent(new Event('change', { bubbles: true }));
        expect(el.checked).toBeFalse();
        expect(el.hasAttribute('checked')).toBeFalse();
        expect(el.presenter.checkIcon.isConnected).toBeFalse();
    });

    it('makes an initial indeterminate state take precedence over checked', () => {
        const el = mount({ checked: '', indeterminate: '', required: '' });
        const control = controlOf(el);

        expect(el.checked).toBeFalse();
        expect(el.indeterminate).toBeTrue();
        expect(control.checked).toBeFalse();
        expect(control.defaultChecked).toBeFalse();
        expect(control.indeterminate).toBeTrue();
        expect(control.required).toBeTrue();
        expect(el.hasAttribute('checked')).toBeFalse();
        expect(el.hasAttribute('indeterminate')).toBeTrue();
        expect(el.presenter.checkIcon.isConnected).toBeTrue();
        expect(el.presenter.checkIcon.getAttribute('name')).toBe('indeterminate');

        el.removeAttribute('required');
        expect(control.required).toBeFalse();
    });

    it('reflects the form-reset default through default-checked', () => {
        const el = mount();
        const control = controlOf(el);

        el.defaultChecked = true;
        expect(control.defaultChecked).toBeTrue();
        expect(el.hasAttribute('default-checked')).toBeTrue();
        expect(el.checked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();

        el.defaultChecked = false;
        expect(control.defaultChecked).toBeFalse();
        expect(el.hasAttribute('default-checked')).toBeFalse();
        expect(el.checked).toBeFalse();
        expect(el.hasAttribute('checked')).toBeFalse();
    });

    it('checks and clears indeterminate state after native activation', () => {
        const el = mount({ indeterminate: '' });
        const control = controlOf(el);

        expect(el.checked).toBeFalse();
        expect(el.presenter.checkIcon.isConnected).toBeTrue();
        expect(el.presenter.checkIcon.getAttribute('name')).toBe('indeterminate');

        control.click();

        expect(control.checked).toBeTrue();
        expect(el.checked).toBeTrue();
        expect(control.indeterminate).toBeFalse();
        expect(el.indeterminate).toBeFalse();
        expect(el.hasAttribute('checked')).toBeTrue();
        expect(el.hasAttribute('indeterminate')).toBeFalse();
        expect(el.presenter.checkIcon.isConnected).toBeTrue();
        expect(el.presenter.checkIcon.getAttribute('name')).toBe('check');
    });

    it('keeps checked and indeterminate mutually exclusive', () => {
        const el = mount();

        el.checked = true;
        el.indeterminate = true;
        expect(el.checked).toBeFalse();
        expect(el.indeterminate).toBeTrue();
        expect(el.hasAttribute('checked')).toBeFalse();
        expect(el.hasAttribute('indeterminate')).toBeTrue();

        el.checked = true;
        expect(el.checked).toBeTrue();
        expect(el.indeterminate).toBeFalse();
        expect(el.hasAttribute('checked')).toBeTrue();
        expect(el.hasAttribute('indeterminate')).toBeFalse();
    });

    it('updates derived presentation after a form reset', async () => {
        const form = document.createElement('form');
        const el = document.createElement(tag);
        el.textContent = 'Accept';
        form.append(el);
        document.body.append(form);
        hosts.push(form);
        el.checked = true;
        expect(el.hasAttribute('checked')).toBeTrue();

        form.reset();
        await Promise.resolve();

        expect(el.checked).toBeFalse();
        expect(el.hasAttribute('checked')).toBeFalse();
        expect(el.presenter.checkIcon.isConnected).toBeFalse();
    });

    it('restores a declarative default-checked value on form reset', async () => {
        const form = document.createElement('form');
        const el = document.createElement(tag);
        el.setAttribute('default-checked', '');
        el.textContent = 'Accept';
        form.append(el);
        document.body.append(form);
        hosts.push(form);
        const control = controlOf(el);

        expect(control.defaultChecked).toBeTrue();
        expect(el.defaultChecked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();
        control.click();
        expect(el.checked).toBeFalse();
        expect(el.hasAttribute('checked')).toBeFalse();
        expect(el.hasAttribute('default-checked')).toBeTrue();

        form.reset();
        await Promise.resolve();

        expect(el.checked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();
        expect(el.presenter.checkIcon.isConnected).toBeTrue();
    });

    it('rebinds reset handling after moving into a form', async () => {
        const el = mount();
        const control = controlOf(el);
        const form = document.createElement('form');
        hosts.push(form);
        document.body.append(form);
        form.append(el);
        control.defaultChecked = true;
        el.checked = false;

        form.reset();
        await Promise.resolve();

        expect(el.checked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();
        expect(el.presenter.checkIcon.isConnected).toBeTrue();
    });

    it('rebinds reset handling when the form attribute names another form', async () => {
        const el = mount();
        const form = document.createElement('form');
        form.id = 'ltc-checkbox-outside-form';
        hosts.push(form);
        document.body.append(form);
        el.setAttribute('form', form.id);
        controlOf(el).defaultChecked = true;
        el.checked = false;

        form.reset();
        await Promise.resolve();

        expect(el.checked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();
    });

    it('describes its control with help text', () => {
        const el = document.createElement(tag);
        el.innerHTML = 'Accept <span data-slot="help-text">Required to continue.</span>';
        document.body.append(el);
        hosts.push(el);

        const help = document.getElementById(controlOf(el).getAttribute('aria-describedby'));
        expect(help.textContent).toBe('Required to continue.');
    });

    it('presents a switch without a check icon', () => {
        const el = mount({ variant: 'switch', checked: '' });
        const control = controlOf(el);

        expect(control.getAttribute('role')).toBe('switch');
        expect(el.checked).toBeTrue();
        expect(el.presenter.checkIcon.isConnected).toBeFalse();

        el.variant = null;
        expect(control.hasAttribute('role')).toBeFalse();
        expect(el.presenter.checkIcon.isConnected).toBeTrue();

        el.variant = 'switch';
        expect(control.getAttribute('role')).toBe('switch');
        expect(el.presenter.checkIcon.isConnected).toBeFalse();
    });

    it('toggles a switch natively and submits it like a checkbox', () => {
        const form = document.createElement('form');
        form.innerHTML = '<ltc-checkbox variant="switch" name="alerts">Alerts</ltc-checkbox>';
        document.body.append(form);
        hosts.push(form);
        const el = form.firstElementChild;

        controlOf(el).click();

        expect(el.checked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();
        expect(new FormData(form).get('alerts')).toBe('on');
    });
});

describe('Checkbox layout', () => {
    let hosts;
    let style;

    beforeAll(() => {
        style = document.createElement('style');
        style.textContent = [
            geometryStyles,
            typographyStyles,
        ].join('\n');
        document.head.append(style);
    });

    afterAll(() => style.remove());

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
    });

    function mount({ helpText = false, lineHeight } = {}) {
        const row = document.createElement('div');
        if (lineHeight) row.style.lineHeight = lineHeight;
        const el = document.createElement(layoutTag);
        el.append('Accept');
        if (helpText) {
            const help = document.createElement('div');
            help.dataset.slot = 'help-text';
            help.textContent = 'Additional information';
            el.append(help);
        }
        row.append(el);
        document.body.append(row);
        hosts.push(row);
        return el;
    }

    it('uses only the declared margin between the label and help text', () => {
        const el = mount({ helpText: true });
        const label = el.querySelector('label');
        const help = el.querySelector('[data-slot="help-text"]');
        const declaredGap = parseFloat(getComputedStyle(help).marginTop);
        const renderedGap = () => (
            help.getBoundingClientRect().top - label.getBoundingClientRect().bottom
        );

        expect(renderedGap()).toBeCloseTo(declaredGap, 5);
        el.checked = true;
        expect(renderedGap()).toBeCloseTo(declaredGap, 5);
    });

    it('does not shift vertically when checked without help text', () => {
        const el = mount({ lineHeight: '40px' });
        const label = el.querySelector('label');
        const box = el.querySelector('.ltc-checkbox-box');
        const positions = () => [el, label, box].map(node => (
            node.getBoundingClientRect().top
        ));
        const uncheckedPositions = positions();

        el.checked = true;

        expect(positions()).toEqual(uncheckedPositions);
    });

    it('centers the check and indeterminate icons in the box at every size', async () => {
        const states = [];
        for (const size of ['small', 'medium', 'large']) {
            for (const state of ['checked', 'indeterminate']) {
                const el = mount();
                el.size = size;
                el[state] = true;
                states.push({ el, label: `${size} ${state}` });
            }
        }
        await new Promise(requestAnimationFrame);

        for (const { el, label } of states) {
            const box = el.querySelector('.ltc-checkbox-box').getBoundingClientRect();
            const glyph = el.querySelector('.ltc-checkbox-box svg').getBoundingClientRect();
            expect(glyph.top - box.top).withContext(label).toBeCloseTo(box.bottom - glyph.bottom, 5);
            expect(glyph.left - box.left).withContext(label).toBeCloseTo(box.right - glyph.right, 5);
            expect(glyph.height).withContext(label).toBeLessThan(box.height);
        }
    });

    it('slides the switch thumb without moving the switch', async () => {
        const el = mount();
        el.variant = 'switch';
        el.style.setProperty('--ltc-transition-fast', '0s');
        const box = el.querySelector('.ltc-checkbox-box');
        const boxTop = box.getBoundingClientRect().top;
        const off = getComputedStyle(box, '::before').translate;

        el.checked = true;

        expect(getComputedStyle(box, '::before').translate).not.toBe(off);
        expect(box.getBoundingClientRect().top).toBe(boxTop);
        expect(box.getBoundingClientRect().width).toBeCloseTo(
            box.getBoundingClientRect().height * 2, 0);
    });
});

describe('Checkbox contrast', () => {
    const themeStyles = [
        darkColorStyles, lightColorStyles, themeRoleStyles, darkThemeStyles, lightThemeStyles,
    ].join('\n').replace(/@import[^;]+;/g, '');
    let container;
    let style;

    beforeEach(() => {
        style = document.createElement('style');
        style.textContent = `${geometryStyles}\n${themeStyles}
            .ltc-checkbox-box { transition: none !important; }`;
        container = document.createElement('div');
        document.head.append(style);
        document.body.append(container);
    });

    afterEach(() => {
        style.remove();
        container.remove();
    });

    function luminance(color) {
        const channels = color.match(/[\d.]+/g).slice(0, 3).map(channel => {
            const value = channel / 255;
            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    }

    function contrast(first, second) {
        const [dark, light] = [luminance(first), luminance(second)].sort((a, b) => a - b);
        return (light + 0.05) / (dark + 0.05);
    }

    for (const [theme, minimum] of [['dark', 4.5], ['light', 3]]) {
        for (const state of ['checked', 'indeterminate']) {
            it(`keeps the ${state} mark readable in the ${theme} theme`, () => {
                container.className = `ltc-theme-${theme}`;
                const el = document.createElement(layoutTag);
                el[state] = true;
                container.append(el);
                const box = getComputedStyle(el.querySelector('.ltc-checkbox-box'));

                expect(contrast(box.color, box.backgroundColor)).toBeGreaterThanOrEqual(minimum);
            });
        }
    }
});
