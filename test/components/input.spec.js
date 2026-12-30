import LatticeComponent from '../../src/core/LatticeComponent.js';
import InputPresenter from '../../src/components/input/InputPresenter.js';
import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';

describe('ltc-input', () => {
    let hosts;

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
    });

    function mount(attrs = {}) {
        const el = document.createElement('ltc-input');
        for (const [key, value] of Object.entries(attrs))
            el.setAttribute(key, value);
        document.body.append(el);
        hosts.push(el);
        return el;
    }

    function controlOf(el) {
        return el.querySelector('input');
    }

    it('draws placeholder text in the shared placeholder color', () => {
        const el = mount({ placeholder: 'Search' });
        el.style.setProperty('--ltc-color-neutral-500', 'rgb(1, 2, 3)');
        const style = getComputedStyle(el.querySelector('input'), '::placeholder');
        expect(style.color).toBe('rgb(1, 2, 3)');
    });

    it('builds separate associated label, control, and help-text items', () => {
        const el = document.createElement('ltc-input');
        el.id = 'account-email';
        el.label = 'Email address';
        const prefix = document.createElement('span');
        prefix.dataset.slot = 'prefix';
        prefix.textContent = '@';
        const suffix = document.createElement('span');
        suffix.dataset.slot = 'suffix';
        suffix.textContent = 'Required';
        const help = document.createElement('span');
        help.dataset.slot = 'help-text';
        help.textContent = 'Used for account notices';
        el.append(prefix, suffix, help);
        document.body.append(el);
        hosts.push(el);

        const label = el.querySelector(':scope > label');
        const box = el.querySelector(':scope > .ltc-input-box');
        const control = controlOf(el);

        expect([...el.childNodes]).toEqual([label, box, help]);
        expect(label.textContent).toBe('Email address');
        expect([...box.children]).toEqual([prefix, control, suffix]);
        expect(control.id).toBe('account-email-control');
        expect(label.htmlFor).toBe(control.id);
        expect(el.getAttribute('label')).toBe('Email address');
    });

    it('accepts slotted label content and leaves out an empty label', () => {
        const el = mount();
        const rich = document.createElement('ltc-input');
        rich.innerHTML = '<span data-slot="label">Email <em>(work)</em></span>';
        document.body.append(rich);
        hosts.push(rich);

        expect(el.querySelector(':scope > label')).toBeNull();
        expect(rich.firstElementChild.localName).toBe('label');
        expect(rich.firstElementChild.textContent).toBe('Email (work)');
        el.label = 'Name';
        expect(el.firstElementChild.textContent).toBe('Name');
    });

    it('lets the label slot take precedence over the label attribute', () => {
        const el = document.createElement('ltc-input');
        el.setAttribute('label', 'Fallback');
        el.innerHTML = '<span data-slot="label">Email <em>(work)</em></span>';
        document.body.append(el);
        hosts.push(el);

        const label = el.querySelector(':scope > label');
        expect(label.textContent).toBe('Email (work)');

        el.label = 'Updated';
        expect(label.textContent).toBe('Email (work)');
    });

    it('is named by a native label wrapped around it', () => {
        const label = document.createElement('label');
        label.append('Nickname ', document.createElement('ltc-input'));
        document.body.append(label);
        hosts.push(label);

        expect(label.querySelectorAll('label')).toHaveSize(0);
        expect(label.control).toBe(controlOf(label));
    });

    it('generates unique control IDs when the host has no ID', () => {
        const first = mount({ label: 'First' });
        const second = mount({ label: 'Second' });
        const firstControl = controlOf(first);
        const secondControl = controlOf(second);

        expect(firstControl.id).toBeTruthy();
        expect(secondControl.id).toBeTruthy();
        expect(firstControl.id).not.toBe(secondControl.id);
        expect(first.querySelector('label').htmlFor).toBe(firstControl.id);
        expect(second.querySelector('label').htmlFor).toBe(secondControl.id);
    });

    it('supports start-positioned labels', () => {
        const el = mount({ 'label-position': 'start' });

        expect(el.labelPosition).toBe('start');
        el.labelPosition = null;
        expect(el.labelPosition).toBe('top');
        expect(el.hasAttribute('label-position')).toBeFalse();
    });

    it('applies presenter defaults and input-specific defaults', () => {
        const el = mount();
        const control = controlOf(el);

        expect(el.disabled).toBeFalse();
        expect(control.disabled).toBeFalse();
        expect(el.size).toBe('medium');
        expect(el.type).toBe('text');
        expect(control.type).toBe('text');
        expect(el.variant).toBe('standard');
        expect(Object.keys(el.presenter.state).sort()).toEqual(['built', 'label', 'labelText']);
        el.size = 'large';
        expect(el.getAttribute('size')).toBe('large');
        expect(control.hasAttribute('size')).toBeFalse();
    });

    it('synchronizes disabled state to the native input', () => {
        const el = mount();
        const control = controlOf(el);

        el.disabled = '';
        expect(el.disabled).toBeTrue();
        expect(control.disabled).toBeTrue();
        el.disabled = false;
        expect(control.disabled).toBeFalse();
    });

    it('adds and removes native string attributes', () => {
        const el = mount({ name: 'account', placeholder: 'Email' });
        const control = controlOf(el);

        expect(control.getAttribute('name')).toBe('account');
        expect(control.getAttribute('placeholder')).toBe('Email');
        el.removeAttribute('name');
        el.placeholder = null;
        expect(control.hasAttribute('name')).toBeFalse();
        expect(control.hasAttribute('placeholder')).toBeFalse();
    });

    it('matches native input attribute behavior', () => {
        const attributes = [
            ['autocapitalize', 'words', 'autocapitalize'],
            ['autocomplete', 'email', 'autocomplete'],
            ['autocorrect', 'off', 'autocorrect'],
            ['autofocus', 'false', 'autofocus'],
            ['enterkeyhint', 'go', 'enterKeyHint'],
            ['inputmode', 'email', 'inputMode'],
            ['max', '10', 'max'],
            ['maxlength', '12', 'maxLength'],
            ['min', '1', 'min'],
            ['minlength', '2', 'minLength'],
            ['name', 'account', 'name'],
            ['pattern', '[a-z]+', 'pattern'],
            ['placeholder', 'Email', 'placeholder'],
            ['readonly', 'false', 'readOnly'],
            ['required', 'false', 'required'],
            ['step', '0.5', 'step'],
        ];
        const el = mount();
        const control = controlOf(el);
        const native = document.createElement('input');

        for (const [attribute, value, property] of attributes) {
            el.setAttribute(attribute, value);
            native.setAttribute(attribute, value);

            expect(el.getAttribute(attribute))
                .withContext(`host ${attribute}`)
                .toBe(native.getAttribute(attribute));
            expect(control[property])
                .withContext(`set ${attribute}`)
                .toBe(native[property]);

            el.removeAttribute(attribute);
            native.removeAttribute(attribute);

            expect(control[property])
                .withContext(`remove ${attribute}`)
                .toBe(native[property]);
        }
    });

    for (const tag of ['ltc-input', 'ltc-textarea']) {
        it(`exposes ${tag} length limits as numbers`, () => {
            const el = document.createElement(tag);
            expect(el.maxlength).toBeNull();
            expect(el.minlength).toBeNull();

            el.setAttribute('maxlength', '12');
            el.minlength = 2;
            expect(el.maxlength).toBe(12);
            expect(el.minlength).toBe(2);
            expect(el.control.maxLength).toBe(12);
            expect(el.control.minLength).toBe(2);

            el.setAttribute('maxlength', '');
            el.minlength = null;
            expect(el.maxlength).toBeNull();
            expect(el.control.maxLength).toBe(-1);
            expect(el.control.minLength).toBe(-1);
        });
    }

    it('updates type and exposes the native live value', () => {
        const el = mount({ type: 'email' });
        const control = controlOf(el);

        expect(control.type).toBe('email');
        el.type = 'number';
        expect(control.type).toBe('number');
        el.type = 'text';
        el.value = 'presenter';
        expect(control.value).toBe('presenter');
        control.value = 'native';
        expect(el.value).toBe('native');
        expect(control.isConnected).toBeTrue();
    });

    it('removes the native type attribute when the host attribute is removed', () => {
        const el = mount({ type: 'email' });
        const control = controlOf(el);

        el.removeAttribute('type');

        expect(el.type).toBe('text');
        expect(control.type).toBe('text');
        expect(control.hasAttribute('type')).toBeFalse();
    });

    it('reads native changes without a mirrored presenter value', () => {
        const el = mount({ name: 'account', required: '' });
        const control = controlOf(el);

        control.setAttribute('name', 'native-name');
        control.required = false;
        control.disabled = true;
        control.value = 'autofilled';

        expect(el.name).toBe('native-name');
        expect(el.required).toBeFalse();
        expect(el.disabled).toBeTrue();
        expect(el.value).toBe('autofilled');
        expect(el.presenter.state.name).toBeUndefined();
        expect(el.presenter.state.required).toBeUndefined();
        expect(el.presenter.state.disabled).toBeUndefined();
        expect(el.presenter.state.value).toBeUndefined();
    });

    it('reads the native value after a form reset', () => {
        const form = document.createElement('form');
        const el = document.createElement('ltc-input');
        form.append(el);
        document.body.append(form);
        hosts.push(form);
        const control = controlOf(el);
        control.defaultValue = 'default';
        el.value = 'changed';

        form.reset();

        expect(el.value).toBe('default');
        expect(control.value).toBe('default');
    });

    it('uses a declarative value as the native form-reset default', () => {
        const form = document.createElement('form');
        const el = document.createElement('ltc-input');
        el.setAttribute('value', 'initial');
        form.append(el);
        document.body.append(form);
        hosts.push(form);
        const control = controlOf(el);

        expect(control.defaultValue).toBe('initial');
        el.value = 'changed';
        form.reset();

        expect(el.value).toBe('initial');
        expect(control.value).toBe('initial');
    });

    it('updates the reset default without replacing a dirty live value', () => {
        const el = mount({ value: 'initial' });
        const control = controlOf(el);
        el.value = 'live';

        el.setAttribute('value', 'next');

        expect(control.defaultValue).toBe('next');
        expect(el.value).toBe('live');
        el.removeAttribute('value');
        expect(control.defaultValue).toBe('');
        expect(el.value).toBe('live');
    });

    it('forwards spellcheck to the native input as true or false', () => {
        const el = mount({ spellcheck: 'false' });

        expect(controlOf(el).getAttribute('spellcheck')).toBe('false');
        expect(el.spellcheck).toBeFalse();
        expect(controlOf(el).spellcheck).toBeFalse();
        el.spellcheck = true;
        expect(controlOf(el).getAttribute('spellcheck')).toBe('true');
        expect(el.spellcheck).toBeTrue();
        el.removeAttribute('spellcheck');
        expect(controlOf(el).hasAttribute('spellcheck')).toBeFalse();
        expect(el.spellcheck).toBeTrue();
    });

    it('sets the reset default through defaultValue and updates the clear button', () => {
        const form = document.createElement('form');
        const el = document.createElement('ltc-input');
        el.setAttribute('clearable', '');
        form.append(el);
        document.body.append(form);
        hosts.push(form);
        const clear = el.querySelector('.ltc-input-clear');

        el.defaultValue = 'initial';
        expect(controlOf(el).defaultValue).toBe('initial');
        expect(el.value).toBe('initial');
        expect(clear.hidden).toBeFalse();
        el.value = 'changed';
        form.reset();
        expect(el.value).toBe('initial');
    });

    it('reads and writes the value as a number and as a date', () => {
        const number = mount({ type: 'number', value: '4' });
        expect(number.valueAsNumber).toBe(4);
        number.valueAsNumber = 7;
        expect(number.value).toBe('7');
        number.value = '';
        expect(number.valueAsNumber).toBeNaN();

        const date = mount({ type: 'date', value: '2026-03-04' });
        expect(date.valueAsDate.toISOString()).toBe('2026-03-04T00:00:00.000Z');
        date.valueAsDate = new Date(Date.UTC(2027, 0, 2));
        expect(date.value).toBe('2027-01-02');
        expect(mount().valueAsDate).toBeNull();
    });

    it('hides the native spin buttons with no-spin-buttons', () => {
        const el = mount({ type: 'number', 'no-spin-buttons': '' });

        expect(el.noSpinButtons).toBeTrue();
        expect(getComputedStyle(controlOf(el)).appearance).toBe('textfield');
        el.noSpinButtons = false;
        expect(el.hasAttribute('no-spin-buttons')).toBeFalse();
        expect(getComputedStyle(controlOf(el)).appearance).toBe('none');
    });

    it('replays properties assigned before custom-element upgrade', () => {
        const tag = 'ltc-test-input-replay';
        const el = document.createElement(tag);
        el.name = 'account';
        el.placeholder = 'Email';
        el.type = 'email';
        el.value = 'before-upgrade';
        el.disabled = '';
        el.readonly = '';
        el.required = '';
        const Component = class extends LatticeComponent.present(
            InputPresenter
        ) {};
        customElements.define(tag, Component);
        document.body.append(el);
        hosts.push(el);
        const control = controlOf(el);

        expect(control.getAttribute('name')).toBe('account');
        expect(control.getAttribute('placeholder')).toBe('Email');
        expect(control.type).toBe('email');
        expect(control.value).toBe('before-upgrade');
        expect(control.disabled).toBeTrue();
        expect(control.hasAttribute('readonly')).toBeTrue();
        expect(control.hasAttribute('required')).toBeTrue();
    });
    describe('clear button', () => {
        function clearOf(el) {
            return el.querySelector('.ltc-input-clear');
        }

        it('shows a slotted clear icon in the clear button', () => {
            const el = document.createElement('ltc-input');
            el.setAttribute('value', 'Bolt');
            const icon = document.createElement('span');
            icon.dataset.slot = 'clear-icon';
            icon.textContent = 'x';
            el.append(icon);
            document.body.append(el);
            hosts.push(el);

            expect(icon.isConnected).toBeFalse();
            el.clearable = true;
            expect(icon.parentNode).toBe(clearOf(el));
            expect(getComputedStyle(clearOf(el)).maskImage).toBe('none');
            icon.click();
            expect(el.value).toBe('');
            el.remove();
            document.body.append(el);
            expect(el.querySelectorAll('[data-slot="clear-icon"]').length).toBe(1);
        });

        it('creates no clear button unless clearable', () => {
            const el = mount({ value: 'Bolt' });

            expect(clearOf(el)).toBeNull();
            el.clearable = true;
            expect(clearOf(el).hidden).toBeFalse();
            expect(clearOf(el).getAttribute('aria-label')).toBe('Clear entry');
            expect(clearOf(el).previousElementSibling).toBe(controlOf(el));
        });

        it('shows only while there is a value to clear', () => {
            const el = mount({ clearable: '' });

            expect(clearOf(el).hidden).toBeTrue();
            controlOf(el).value = 'Bolt';
            controlOf(el).dispatchEvent(new Event('input', { bubbles: true }));
            expect(clearOf(el).hidden).toBeFalse();
            el.value = '';
            expect(clearOf(el).hidden).toBeTrue();
            el.value = 'Bolt';
            el.disabled = true;
            expect(clearOf(el).hidden).toBeTrue();
            el.disabled = false;
            el.setAttribute('readonly', '');
            expect(clearOf(el).hidden).toBeTrue();
        });

        it('clears the value, emits ltc-clear, input, and change, and refocuses', () => {
            const el = mount({ clearable: '', value: 'Bolt' });
            const events = [];
            for (const type of ['ltc-clear', 'input', 'change'])
                el.addEventListener(type, () => events.push(type));

            clearOf(el).click();

            expect(el.value).toBe('');
            expect(events).toEqual(['ltc-clear', 'input', 'change']);
            expect(document.activeElement).toBe(controlOf(el));
            expect(clearOf(el).hidden).toBeTrue();
        });

        it('keeps a single clear button across reconnects', () => {
            const el = mount({ clearable: '', value: 'Bolt' });

            el.remove();
            document.body.append(el);
            el.clearable = false;
            el.clearable = true;
            expect(el.querySelectorAll('.ltc-input-clear').length).toBe(1);
        });

        it('syncs the clear button when the owning form resets', async () => {
            const form = document.createElement('form');
            form.innerHTML = '<ltc-input clearable></ltc-input>';
            document.body.append(form);
            hosts.push(form);
            const el = form.firstElementChild;

            el.value = 'Bolt';
            expect(clearOf(el).hidden).toBeFalse();
            form.reset();
            await Promise.resolve();
            expect(el.value).toBe('');
            expect(clearOf(el).hidden).toBeTrue();
        });
    });

    it('associates help-text with the native control via aria-describedby', () => {
        const el = document.createElement('ltc-input');
        el.innerHTML = '<span data-slot="help-text">Use your work email.</span>';
        document.body.append(el);
        hosts.push(el);
        const help = el.querySelector('[data-slot="help-text"]');

        expect(help.id).toBeTruthy();
        expect(controlOf(el).getAttribute('aria-describedby')).toBe(help.id);

        el.remove();
        document.body.append(el);
        expect(controlOf(el).getAttribute('aria-describedby')).toBe(help.id);
    });

    it('links help-text present at custom-element upgrade', () => {
        const tag = 'ltc-test-input-help-upgrade';
        const el = document.createElement(tag);
        el.innerHTML = '<span data-slot="help-text" id="upgrade-help">Details</span>';
        document.body.append(el);
        hosts.push(el);

        const Component = class extends LatticeComponent.present(InputPresenter) {};
        customElements.define(tag, Component);

        const help = el.querySelector('[data-slot="help-text"]');
        expect(help.id).toBe('upgrade-help');
        expect(controlOf(el).getAttribute('aria-describedby')).toBe('upgrade-help');
    });
    it('rounds its box fully when pill is set', () => {
        const style = document.createElement('style');
        style.textContent = geometryStyles;
        document.head.append(style);
        const el = mount();
        const box = el.querySelector('.ltc-input-box');
        const squared = parseFloat(getComputedStyle(box).borderTopLeftRadius);

        el.pill = true;
        expect(el.hasAttribute('pill')).toBeTrue();
        expect(parseFloat(getComputedStyle(box).borderTopLeftRadius)).toBeGreaterThan(squared);
        style.remove();
    });

    describe('pressing content beside the control', () => {
        function press(target, options = {}) {
            const event = new MouseEvent('mousedown', {
                bubbles: true, cancelable: true, ...options,
            });
            target.dispatchEvent(event);
            return event;
        }

        function mountWith(markup) {
            const el = document.createElement('ltc-input');
            el.innerHTML = markup;
            document.body.append(el);
            hosts.push(el);
            return el;
        }

        it('focuses the control and keeps focus there', () => {
            const el = mountWith(`
                <ltc-icon data-slot="prefix" library="core" name="check"></ltc-icon>`);
            const event = press(el.querySelector('ltc-icon'));
            expect(document.activeElement).toBe(controlOf(el));
            expect(event.defaultPrevented).toBeTrue();
        });

        it('leaves interactive content alone, even inside a focusable parent', () => {
            const el = mountWith(`
                <span data-slot="prefix">$</span>
                <ltc-button data-slot="suffix"><i>Go</i></ltc-button>`);
            const parent = document.createElement('div');
            parent.tabIndex = -1;
            document.body.append(parent);
            hosts.push(parent);
            parent.append(el);

            const event = press(el.querySelector('i'));
            expect(document.activeElement).not.toBe(controlOf(el));
            expect(event.defaultPrevented).toBeFalse();
            press(el.querySelector('span'));
            expect(document.activeElement).toBe(controlOf(el));
        });

        it('ignores other mouse buttons and disabled inputs', () => {
            const el = mountWith('<span data-slot="prefix">$</span>');
            press(el.querySelector('span'), { button: 2 });
            expect(document.activeElement).not.toBe(controlOf(el));
            el.disabled = true;
            press(el.querySelector('span'));
            expect(document.activeElement).not.toBe(controlOf(el));
        });
    });

    describe('prefix and suffix layout', () => {
        const SPACING = 12;

        function mountSlotted(markup) {
            const el = document.createElement('ltc-input');
            el.style.cssText = `--ltc-input-spacing: ${SPACING}px; --ltc-color-neutral-400: gray;`;
            el.innerHTML = markup;
            document.body.append(el);
            hosts.push(el);
            const box = el.querySelector('.ltc-input-box').getBoundingClientRect();
            const [prefix, suffix] = ['prefix', 'suffix'].map(slot =>
                el.querySelector(`[data-slot="${slot}"]`).getBoundingClientRect());
            return { box, prefix, suffix };
        }

        function centerOf(rect) {
            return rect.top + rect.height / 2;
        }

        it('centers content and insets it from the edges', () => {
            const { box, prefix, suffix } = mountSlotted(`
                <span data-slot="prefix">$</span>
                <ltc-icon data-slot="suffix" library="core" name="check"></ltc-icon>`);

            expect(centerOf(prefix)).toBeCloseTo(centerOf(box), 0);
            expect(centerOf(suffix)).toBeCloseTo(centerOf(box), 0);
            expect(prefix.left - box.left).toBeCloseTo(SPACING + 1, 0);
            expect(box.right - suffix.right).toBeCloseTo(SPACING + 1, 0);
        });

        it('leaves the inset of icon buttons to their own padding', () => {
            const { box, prefix, suffix } = mountSlotted(`
                <ltc-button data-slot="prefix" variant="icon">x</ltc-button>
                <ltc-button data-slot="suffix" variant="icon">x</ltc-button>`);

            expect(centerOf(suffix)).toBeCloseTo(centerOf(box), 0);
            expect(prefix.left - box.left).toBeCloseTo(1, 0);
            expect(box.right - suffix.right).toBeCloseTo(1, 0);
        });

        it('hides hidden content', () => {
            const { prefix } = mountSlotted(`
                <span data-slot="prefix" hidden>$</span>
                <span data-slot="suffix">USD</span>`);
            expect(prefix.width).toBe(0);
        });
    });
});
