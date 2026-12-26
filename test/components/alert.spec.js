import LatticeComponent from '../../src/core/LatticeComponent.js';
import AlertPresenter from '../../src/components/alert/AlertPresenter.js';
import '../../src/all.js';

describe('ltc-alert', () => {
    let container;

    afterEach(() => {
        jasmine.clock().uninstall();
        container?.remove();
    });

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
});
