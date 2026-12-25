import LatticeComponent from '../../src/core/LatticeComponent.js';
import DrawerPresenter from '../../src/components/drawer/DrawerPresenter.js';
import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';
import typographyStyles from '../../src/theme/typography.css';

describe('ltc-drawer', () => {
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

    function dialogOf(el) {
        return el.querySelector(':scope > dialog');
    }

    function partOf(el, slot) {
        const selector = `:scope > [data-slot="${slot}"], :scope > header > [data-slot="${slot}"]`;
        return dialogOf(el).querySelector(selector);
    }

    function rectOf(el) {
        return dialogOf(el).getBoundingClientRect();
    }

    function escapeFrom(target) {
        const event = new KeyboardEvent('keydown', {
            key: 'Escape', bubbles: true, cancelable: true,
        });
        target.dispatchEvent(event);
        return event;
    }

    function pointerDownOn(target) {
        target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    }

    function clickOn(target, pressed = target) {
        pointerDownOn(pressed);
        target.dispatchEvent(new PointerEvent('click', { bubbles: true }));
    }

    function mountContained(attributes = '') {
        const parent = mount(`<div style="position: relative; width: 600px; height: 300px">
            <button>Outside</button>
            <ltc-drawer label="Filters" contained ${attributes}>
                <button name="apply">Apply</button>
            </ltc-drawer>
        </div>`);
        return {
            parent,
            el: parent.querySelector('ltc-drawer'),
            outside: parent.querySelector(':scope > button'),
            inside: parent.querySelector('ltc-drawer button[name="apply"]'),
        };
    }

    it('places the label, header actions, body, and footer in the drawer', () => {
        const el = mount(`<ltc-drawer label="Navigation">
            <nav>Links</nav>
            <ltc-button data-slot="header-actions" variant="icon">?</ltc-button>
            <ltc-button data-slot="footer">Close</ltc-button>
        </ltc-drawer>`);
        const dialog = dialogOf(el);

        expect([...el.children]).toEqual([dialog]);
        expect(partOf(el, 'label').textContent).toBe('Navigation');
        expect(partOf(el, 'body').textContent.trim()).toBe('Links');
        expect(partOf(el, 'header-actions').children.length).toBe(1);
        expect(partOf(el, 'footer').textContent.trim()).toBe('Close');
        expect(dialog.getAttribute('aria-labelledby')).toBe(partOf(el, 'label').id);
        expect(el.placement).toBe('end');
        expect(el.contained).toBeFalse();
    });

    it('opens as a modal docked to the inline end of the viewport', async () => {
        const el = mount('<ltc-drawer label="Navigation"></ltc-drawer>');

        await el.show();
        const rect = rectOf(el);

        expect(dialogOf(el).matches(':modal')).toBeTrue();
        expect(document.documentElement.style.overflow).toBe('hidden');
        expect(rect.right).toBe(document.documentElement.clientWidth);
        expect(rect.top).toBe(0);
        expect(rect.height).toBe(innerHeight);
        expect(rect.width).toBe(400);
        await el.hide();
        expect(document.documentElement.style.overflow).toBe('');
    });

    it('docks to each placement edge', async () => {
        const el = mount('<ltc-drawer label="Navigation" placement="start"></ltc-drawer>');
        const width = document.documentElement.clientWidth;
        await el.show();

        expect(rectOf(el).left).toBe(0);
        el.placement = 'top';
        expect(el.getAttribute('placement')).toBe('top');
        expect(rectOf(el).top).toBe(0);
        expect(rectOf(el).width).toBe(width);
        expect(rectOf(el).height).toBe(400);
        el.placement = 'bottom';
        expect(rectOf(el).bottom).toBe(innerHeight);
        await el.hide();
    });

    it('swaps start and end in right-to-left text', async () => {
        const el = mount('<ltc-drawer label="Navigation" dir="rtl"></ltc-drawer>');

        await el.show();
        expect(rectOf(el).left).toBe(0);
        await el.hide();
    });

    it('slides in from its placement edge', () => {
        const el = mount('<ltc-drawer label="Navigation" placement="start"></ltc-drawer>');
        const offset = () => getComputedStyle(dialogOf(el)).translate;

        expect(offset()).toBe('-100%');
        el.placement = 'bottom';
        expect(offset()).toBe('0px 100%');
        el.placement = 'end';
        el.setAttribute('dir', 'rtl');
        expect(offset()).toBe('-100%');
    });

    it('closes from data-drawer="close" but not data-dialog="close"', () => {
        const el = mount(`<ltc-drawer label="Navigation" open>
            <button data-dialog="close">Dialog closer</button>
            <button data-drawer="close">Drawer closer</button>
        </ltc-drawer>`);

        el.querySelector('[data-dialog="close"]').click();
        expect(el.open).toBeTrue();
        el.querySelector('[data-drawer="close"]').click();
        expect(el.open).toBeFalse();
    });

    it('opens a contained drawer inside its positioned ancestor without a modal', () => {
        const { parent, el, outside } = mountContained('open');
        const parentRect = parent.getBoundingClientRect();

        expect(dialogOf(el).open).toBeTrue();
        expect(dialogOf(el).matches(':modal')).toBeFalse();
        expect(document.documentElement.style.overflow).toBe('');
        expect(rectOf(el).right).toBe(parentRect.right);
        expect(rectOf(el).top).toBe(parentRect.top);
        expect(rectOf(el).height).toBe(300);
        outside.focus();
        expect(document.activeElement).toBe(outside);
    });

    it('closes a contained drawer on Escape only while focus is inside', () => {
        const { el, outside, inside } = mountContained('open');
        const sources = [];
        el.addEventListener('ltc-request-close', event => sources.push(event.detail.source));

        escapeFrom(outside);
        expect(el.open).toBeTrue();
        const event = escapeFrom(inside);

        expect(event.defaultPrevented).toBeTrue();
        expect(el.open).toBeFalse();
        expect(sources).toEqual(['keyboard']);
    });

    it('leaves Escape to content inside a contained drawer that handles it', () => {
        const { el, inside } = mountContained('open');
        inside.addEventListener('keydown', event => event.preventDefault());

        escapeFrom(inside);
        expect(el.open).toBeTrue();
    });

    it('lets ltc-request-close keep a contained drawer open', () => {
        const { el, inside } = mountContained('open');
        el.addEventListener('ltc-request-close', event => event.preventDefault());

        escapeFrom(inside);
        expect(el.open).toBeTrue();
    });

    it('closes a contained drawer on outside pointers only with light-dismiss', () => {
        const { el, outside, inside } = mountContained('open');
        const sources = [];
        el.addEventListener('ltc-request-close', event => sources.push(event.detail.source));

        clickOn(outside);
        expect(el.open).toBeTrue();
        el.lightDismiss = true;
        clickOn(inside);
        expect(el.open).toBeTrue();
        clickOn(outside);
        expect(el.open).toBeFalse();
        expect(sources).toEqual(['overlay']);
    });

    it('lets an outside toggle close a light-dismiss drawer without reopening it', () => {
        const { el, outside } = mountContained('light-dismiss');
        outside.addEventListener('click', () => { el.open = !el.open; });

        clickOn(outside);
        expect(el.open).toBeTrue();
        clickOn(outside);
        expect(el.open).toBeFalse();
    });

    it('keeps a light-dismiss drawer open when a press inside ends outside', () => {
        const { parent, el, inside } = mountContained('open light-dismiss');

        clickOn(parent, inside);

        expect(el.open).toBeTrue();
    });

    it('stops listening outside a contained drawer once it closes', async () => {
        const { el, outside, inside } = mountContained('light-dismiss');
        const requests = [];
        el.addEventListener('ltc-request-close', event => requests.push(event));

        await el.show();
        await el.hide();
        clickOn(outside);
        escapeFrom(inside);
        el.open = true;
        el.remove();
        clickOn(outside);

        expect(requests).toEqual([]);
    });

    it('drops the old outside listeners when reopened before it finishes closing', async () => {
        const { el, outside } = mountContained('open light-dismiss');
        const requests = [];

        el.hide();
        await el.show();
        await el.hide();
        el.addEventListener('ltc-request-close', event => requests.push(event));
        clickOn(outside);

        expect(requests).toEqual([]);
    });

    it('keeps the mode it opened with until it closes', async () => {
        const el = mount('<ltc-drawer label="Navigation" open></ltc-drawer>');

        el.contained = true;
        expect(dialogOf(el).matches(':modal')).toBeTrue();
        await el.hide();
        expect(document.documentElement.style.overflow).toBe('');
        await el.show();
        expect(dialogOf(el).matches(':modal')).toBeFalse();
        await el.hide();
    });

    it('replays properties assigned before custom-element upgrade', () => {
        const tag = 'ltc-test-drawer-replay';
        const el = document.createElement(tag);
        el.placement = 'start';
        el.contained = true;
        el.open = true;
        customElements.define(tag, class extends LatticeComponent.present(
            DrawerPresenter
        ) {});
        container = document.createElement('div');
        container.append(el);
        document.body.append(container);

        expect(el.getAttribute('placement')).toBe('start');
        expect(dialogOf(el).open).toBeTrue();
        expect(dialogOf(el).matches(':modal')).toBeFalse();
    });
});
