import LatticeComponent from '../../src/core/LatticeComponent.js';
import AlertPresenter from '../../src/components/alert/AlertPresenter.js';
import '../../src/all.js';

describe('ltc-alert', () => {
    let container;

    afterEach(() => {
        jasmine.clock().uninstall();
        container?.remove();
        document.querySelector('.ltc-toast-stack')?.remove();
    });

    function toastStack() {
        return document.querySelector('.ltc-toast-stack');
    }

    function centerOf(element) {
        const rect = element.getBoundingClientRect();
        return [rect.left + rect.width / 2, rect.top + rect.height / 2];
    }

    function mount(markup) {
        container = document.createElement('div');
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    function nextEvent(el, type) {
        return new Promise(resolve => {
            el.addEventListener(type, resolve, { once: true });
        });
    }

    function eventsOf(el) {
        const events = [];
        for (const type of ['ltc-show', 'ltc-after-show', 'ltc-hide', 'ltc-after-hide'])
            el.addEventListener(type, () => events.push(type));
        return events;
    }

    it('is hidden until open', () => {
        const el = mount('<ltc-alert>Saved</ltc-alert>');

        expect(el.open).toBeFalse();
        expect(getComputedStyle(el).display).toBe('none');
        el.open = true;
        expect(el.hasAttribute('open')).toBeTrue();
        expect(getComputedStyle(el).display).not.toBe('none');
    });

    it('shows and hides through its methods and emits the lifecycle events', async () => {
        const el = mount('<ltc-alert>Saved</ltc-alert>');
        const events = eventsOf(el);

        const shown = nextEvent(el, 'ltc-after-show');
        await el.show();
        await shown;
        expect(el.open).toBeTrue();
        const hidden = nextEvent(el, 'ltc-after-hide');
        await el.hide();
        await hidden;
        expect(el.open).toBeFalse();
        expect(events).toEqual(['ltc-show', 'ltc-after-show', 'ltc-hide', 'ltc-after-hide']);
    });

    it('emits nothing for an alert that starts open', () => {
        container = document.createElement('div');
        const el = document.createElement('ltc-alert');
        el.setAttribute('open', '');
        const events = eventsOf(el);
        container.append(el);
        document.body.append(container);

        expect(events).toEqual([]);
        expect(el.open).toBeTrue();
    });

    it('closes from its close button', () => {
        const el = mount('<ltc-alert open closable>Saved</ltc-alert>');

        el.querySelector('[data-slot="close"] button').click();
        expect(el.open).toBeFalse();
    });

    it('closes itself after its duration, including when it starts open', () => {
        jasmine.clock().install();
        const el = mount('<ltc-alert open duration="3000">Saved</ltc-alert>');

        jasmine.clock().tick(2900);
        expect(el.open).toBeTrue();
        jasmine.clock().tick(200);
        expect(el.open).toBeFalse();
    });

    it('replays open assigned before custom-element upgrade', () => {
        const tag = 'ltc-test-alert-replay';
        const el = document.createElement(tag);
        el.open = true;
        customElements.define(tag, class extends LatticeComponent.present(AlertPresenter) {});
        container = document.createElement('div');
        container.append(el);
        document.body.append(container);

        expect(el.hasAttribute('open')).toBeTrue();
    });

    it('reads and updates alert text without removing its close button or icon', () => {
        const el = mount(
            '<ltc-alert open closable><span data-slot="icon">!</span>Initial</ltc-alert>'
        );

        expect(el.text).toBe('Initial');
        el.text = 'Updated message';
        expect(el.text).toBe('Updated message');
        expect(el.querySelector('[data-slot="close"] button')).not.toBeNull();
        expect(el.querySelector('[data-slot="icon"]')?.textContent).toBe('!');
    });

    it('inherits presenter marker classes when subclassing a built-in presenter', () => {
        const tag = 'ltc-test-custom-alert';
        class CustomAlertPresenter extends AlertPresenter {}
        class CustomAlert extends LatticeComponent.present(CustomAlertPresenter) {
            static defaultTagName = tag;
        }
        CustomAlert.register();
        const el = mount(`<${tag} open>Hello</${tag}>`);

        expect(el.classList.contains('ltc-alert')).toBeTrue();
        expect(el.classList.contains(tag)).toBeTrue();
    });

    describe('as a toast', () => {
        it('moves into the top-layer stack and leaves the DOM after it hides', async () => {
            const el = mount('<ltc-alert>Saved</ltc-alert>');

            const toasted = el.toast();
            expect(el.parentElement).toBe(toastStack());
            expect(toastStack().matches(':popover-open')).toBeTrue();
            expect(el.open).toBeTrue();
            await el.hide();
            await toasted;
            expect(el.isConnected).toBeFalse();
            expect(toastStack()).toBeNull();
        });

        it('keeps the stack while other toasts remain', async () => {
            const first = mount('<ltc-alert>First</ltc-alert>');
            const second = document.createElement('ltc-alert');
            second.textContent = 'Second';

            first.toast();
            const secondToasted = second.toast();
            expect([...toastStack().children]).toEqual([first, second]);
            await second.hide();
            await secondToasted;
            expect([...toastStack().children]).toEqual([first]);
        });

        it('returns the same promise while it is showing and can be toasted again', async () => {
            const el = mount('<ltc-alert>Saved</ltc-alert>');

            const toasted = el.toast();
            expect(el.toast()).toBe(toasted);
            await el.hide();
            await toasted;
            const again = el.toast();
            expect(el.parentElement).toBe(toastStack());
            await el.hide();
            await again;
            expect(el.isConnected).toBeFalse();
        });

        it('announces politely unless its color is danger', async () => {
            const el = mount('<ltc-alert>Saved</ltc-alert>');

            const toasted = el.toast();
            expect(el.getAttribute('role')).toBe('status');
            el.color = 'danger';
            expect(el.getAttribute('role')).toBe('alert');
            el.color = 'success';
            expect(el.getAttribute('role')).toBe('status');
            await el.hide();
            await toasted;
            expect(el.getAttribute('role')).toBe('alert');
        });

        it('hides after five seconds unless it has a duration', () => {
            jasmine.clock().install();
            const el = mount('<ltc-alert>Saved</ltc-alert>');
            const timed = document.createElement('ltc-alert');
            timed.duration = 8000;

            el.toast();
            timed.toast();
            jasmine.clock().tick(5100);
            expect(el.open).toBeFalse();
            expect(timed.open).toBeTrue();
            jasmine.clock().tick(3000);
            expect(timed.open).toBeFalse();
        });

        it('creates a closable toast from a message and options', async () => {
            const Alert = customElements.get('ltc-alert');

            const el = Alert.toast('Saved <b>now</b>', { color: 'success', icon: 'check' });
            expect(el).toBeInstanceOf(Alert);
            expect(el.parentElement).toBe(toastStack());
            expect(el.text).toBe('Saved <b>now</b>');
            expect(el.querySelector('b')).toBeNull();
            expect(el.color).toBe('success');
            expect(el.duration).toBe(5000);
            expect(el.querySelector('[data-slot="icon"]').getAttribute('name')).toBe('check');
            const hidden = nextEvent(el, 'ltc-after-hide');
            el.querySelector('[data-slot="close"] button').click();
            await hidden;
            expect(el.isConnected).toBeFalse();
        });

        it('lets the options turn off the close button and set the duration', () => {
            const Alert = customElements.get('ltc-alert');

            const el = Alert.toast('Saved', { closable: false, duration: Infinity });
            expect(el.querySelector('[data-slot="close"]')).toBeNull();
            expect(el.querySelector('[data-slot="icon"]')).toBeNull();
            expect(el.duration).toBe(Infinity);
            el.hide();
        });

        it('stays interactive above a modal dialog and returns to the body when it closes', async () => {
            const first = mount('<ltc-alert>First</ltc-alert>');
            first.toast();
            const dialog = document.createElement('dialog');
            document.body.append(dialog);
            dialog.showModal();

            const second = customElements.get('ltc-alert').toast('Second');
            await nextEvent(second, 'ltc-after-show');
            expect(second.contains(document.elementFromPoint(...centerOf(second)))).toBeTrue();
            const closed = nextEvent(dialog, 'close');
            dialog.close();
            await closed;
            expect(toastStack().parentElement).toBe(document.body);
            expect(toastStack().matches(':popover-open')).toBeTrue();
            expect([...toastStack().children]).toEqual([first, second]);
            dialog.remove();
        });
    });
});
