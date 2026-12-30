import LatticeComponent from '../../src/core/LatticeComponent.js';
import DialogPresenter from '../../src/components/dialog/DialogPresenter.js';
import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';
import transitionStyles from '../../src/theme/transitions.css';
import typographyStyles from '../../src/theme/typography.css';

describe('ltc-dialog', () => {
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

    function closeButtonOf(el) {
        return dialogOf(el).querySelector(':scope > header > [data-slot="close"]');
    }

    function record(el, types) {
        const events = [];
        for (const type of types)
            el.addEventListener(type, event => events.push(event.type));
        return events;
    }

    function nextEvent(target, type) {
        return new Promise(resolve => {
            target.addEventListener(type, resolve, { once: true });
        });
    }

    it('places the label, header actions, body, and footer in the dialog', () => {
        const el = mount(`<ltc-dialog label="Rename card">
            <p>Choose a new name.</p>
            <ltc-button data-slot="header-actions" variant="icon">?</ltc-button>
            <ltc-button data-slot="footer">Cancel</ltc-button>
        </ltc-dialog>`);
        const dialog = dialogOf(el);

        expect([...el.children]).toEqual([dialog]);
        expect(partOf(el, 'label').textContent).toBe('Rename card');
        expect(partOf(el, 'body').textContent.trim()).toBe('Choose a new name.');
        expect(partOf(el, 'header-actions').children.length).toBe(1);
        expect(partOf(el, 'footer').textContent.trim()).toBe('Cancel');
        expect(dialog.getAttribute('aria-labelledby')).toBe(partOf(el, 'label').id);
        expect(closeButtonOf(el).getAttribute('aria-label')).toBe('Close');
        expect(partOf(el, 'label').getAttribute('role')).toBe('heading');
        expect(partOf(el, 'label').getAttribute('aria-level')).toBe('2');
        expect(dialog.open).toBeFalse();
    });

    it('labels the dialog directly when its header is hidden', () => {
        const el = mount('<ltc-dialog label="Confirm" no-header></ltc-dialog>');
        const dialog = dialogOf(el);

        expect(dialog.getAttribute('aria-label')).toBe('Confirm');
        expect(dialog.hasAttribute('aria-labelledby')).toBeFalse();
        expect(getComputedStyle(dialog.querySelector('header')).display).toBe('none');
        el.noHeader = false;
        expect(dialog.hasAttribute('aria-label')).toBeFalse();
    });

    it('lets the label slot take precedence over the label attribute', () => {
        const el = mount(`<ltc-dialog label="Fallback">
            <span data-slot="label">Rename <em>card</em></span>
        </ltc-dialog>`);
        const dialog = dialogOf(el);

        expect(partOf(el, 'label').textContent).toBe('Rename card');
        el.label = 'Updated';
        expect(partOf(el, 'label').textContent).toBe('Rename card');

        el.noHeader = true;
        expect(dialog.getAttribute('aria-label')).toBe('Rename card');
    });

    it('opens as a modal and closes, emitting show and hide events in order', async () => {
        const el = mount('<ltc-dialog label="Notice"></ltc-dialog>');
        const events = record(el, ['ltc-show', 'ltc-after-show', 'ltc-hide', 'ltc-after-hide']);

        await el.show();
        expect(dialogOf(el).matches(':modal')).toBeTrue();
        expect(el.hasAttribute('open')).toBeTrue();
        await el.hide();
        expect(dialogOf(el).open).toBeFalse();
        expect(el.hasAttribute('open')).toBeFalse();
        expect(events).toEqual(['ltc-show', 'ltc-after-show', 'ltc-hide', 'ltc-after-hide']);
    });

    it('waits for the open and close transitions before the after events', async () => {
        const transitions = document.createElement('style');
        transitions.textContent = transitionStyles;
        document.head.append(transitions);
        const el = mount('<ltc-dialog label="Notice"></ltc-dialog>');
        const started = performance.now();

        await el.show();
        const opened = performance.now();
        await el.hide();
        const closed = performance.now();
        transitions.remove();

        expect(opened - started).toBeGreaterThan(150);
        expect(closed - opened).toBeGreaterThan(150);
    });

    it('keeps its column layout while the close transition runs', async () => {
        const transitions = document.createElement('style');
        transitions.textContent = transitionStyles;
        document.head.append(transitions);
        const el = mount('<ltc-dialog label="Notice"></ltc-dialog>');
        await el.show();

        const hidden = el.hide();
        const layout = getComputedStyle(dialogOf(el));
        const closing = [layout.display, layout.flexDirection];
        await hidden;
        transitions.remove();

        expect(closing).toEqual(['flex', 'column']);
    });

    it('opens when the open attribute is present at upgrade', () => {
        const el = mount('<ltc-dialog label="Notice" open></ltc-dialog>');

        expect(dialogOf(el).matches(':modal')).toBeTrue();
    });

    it('lets ltc-request-close keep the dialog open', async () => {
        const el = mount('<ltc-dialog label="Unsaved" open></ltc-dialog>');
        const sources = [];
        el.addEventListener('ltc-request-close', event => {
            sources.push(event.detail.source);
            event.preventDefault();
        });

        closeButtonOf(el).click();
        dialogOf(el).dispatchEvent(new Event('cancel', { cancelable: true }));
        await Promise.resolve();

        expect(sources).toEqual(['close-button', 'keyboard']);
        expect(dialogOf(el).open).toBeTrue();
        expect(el.open).toBeTrue();
        await Promise.all(dialogOf(el).getAnimations().map(animation => animation.finished));
    });

    it('closes from the close button and from Escape', async () => {
        const el = mount('<ltc-dialog label="Notice" open></ltc-dialog>');

        closeButtonOf(el).click();
        expect(el.open).toBeFalse();
        await el.show();
        const cancel = new Event('cancel', { cancelable: true });
        dialogOf(el).dispatchEvent(cancel);

        expect(cancel.defaultPrevented).toBeTrue();
        expect(el.open).toBeFalse();
    });

    it('closes on outside clicks only with light-dismiss', () => {
        const el = mount('<ltc-dialog label="Notice" open></ltc-dialog>');
        const outside = () => new PointerEvent('pointerdown', {
            bubbles: true, clientX: 1, clientY: 1,
        });
        const inside = () => {
            const rect = dialogOf(el).getBoundingClientRect();
            return new PointerEvent('pointerdown', {
                bubbles: true, clientX: rect.left + 5, clientY: rect.top + 5,
            });
        };
        const sources = [];
        el.addEventListener('ltc-request-close', event => sources.push(event.detail.source));

        dialogOf(el).dispatchEvent(outside());
        expect(el.open).toBeTrue();
        el.lightDismiss = true;
        dialogOf(el).dispatchEvent(inside());
        expect(el.open).toBeTrue();
        dialogOf(el).dispatchEvent(outside());
        expect(el.open).toBeFalse();
        expect(sources).toEqual(['overlay']);
    });

    it('closes when an element with data-dialog="close" is clicked', () => {
        const el = mount(`<ltc-dialog label="Notice" open>
            <ltc-button data-slot="footer" data-dialog="close">Cancel</ltc-button>
        </ltc-dialog>`);

        el.querySelector('[data-dialog="close"]').click();
        expect(el.open).toBeFalse();
    });

    it('follows a native close from a dialog form', async () => {
        const el = mount(`<ltc-dialog label="Name" open>
            <form method="dialog"><button>Done</button></form>
        </ltc-dialog>`);
        const events = record(el, ['ltc-hide', 'ltc-after-hide']);
        const hidden = nextEvent(el, 'ltc-after-hide');

        el.querySelector('form button').click();
        await hidden;

        expect(el.open).toBeFalse();
        expect(el.hasAttribute('open')).toBeFalse();
        expect(events).toEqual(['ltc-hide', 'ltc-after-hide']);
    });

    it('locks page scrolling until the last open dialog closes', async () => {
        const root = document.documentElement;
        const first = mount(`<div>
            <ltc-dialog label="One"></ltc-dialog>
            <ltc-dialog label="Two"></ltc-dialog>
        </div>`).children[0];
        const second = first.nextElementSibling;

        await first.show();
        await second.show();
        expect(root.style.overflow).toBe('hidden');
        await second.hide();
        expect(root.style.overflow).toBe('hidden');
        await first.hide();
        expect(root.style.overflow).toBe('');
    });

    it('returns focus to the element focused before it opened', async () => {
        const wrapper = mount(`<div>
            <button>Open</button>
            <ltc-dialog label="Notice"><button autofocus>OK</button></ltc-dialog>
        </div>`);
        const trigger = wrapper.querySelector(':scope > button');
        const el = wrapper.querySelector('ltc-dialog');
        trigger.focus();

        await el.show();
        expect(document.activeElement.textContent).toBe('OK');
        await el.hide();
        expect(document.activeElement).toBe(trigger);
    });

    it('focuses an autofocus ltc-button when it opens', async () => {
        const el = mount(`<ltc-dialog label="Delete card">
            <input>
            <ltc-button data-slot="footer">Cancel</ltc-button>
            <ltc-button data-slot="footer" autofocus>Delete</ltc-button>
        </ltc-dialog>`);

        await el.show();

        expect(document.activeElement).toBe(el.querySelector('ltc-button[autofocus]').control);
    });

    it('stays modal when moved while open and releases the scroll lock when removed', () => {
        const el = mount('<ltc-dialog label="Notice" open></ltc-dialog>');
        const other = document.createElement('div');
        document.body.append(other);

        other.append(el);
        expect(dialogOf(el).matches(':modal')).toBeTrue();
        el.remove();
        expect(document.documentElement.style.overflow).toBe('');
        expect(el.open).toBeTrue();
        other.remove();
    });

    it('ignores show and hide events from nested dialogs', async () => {
        const outer = mount(`<ltc-dialog label="Outer">
            <ltc-dialog label="Inner"></ltc-dialog>
        </ltc-dialog>`);
        const inner = outer.querySelector('ltc-dialog');
        await outer.show();
        await inner.show();
        let resolved = false;
        const hiding = outer.hide().then(() => { resolved = true; });
        inner.dispatchEvent(new CustomEvent('ltc-after-hide', { bubbles: true }));
        await Promise.resolve();

        expect(resolved).toBeFalse();
        await hiding;
        await inner.hide();
    });

    it('replays properties assigned before custom-element upgrade', () => {
        const tag = 'ltc-test-dialog-replay';
        const el = document.createElement(tag);
        el.label = 'Early';
        el.open = true;
        customElements.define(tag, class extends LatticeComponent.present(
            DialogPresenter
        ) {});
        container = document.createElement('div');
        container.append(el);
        document.body.append(container);

        expect(partOf(el, 'label').textContent).toBe('Early');
        expect(dialogOf(el).matches(':modal')).toBeTrue();
    });

    it('submits a body form from a footer button that names it', () => {
        const el = mount(`<ltc-dialog label="Rename" open>
            <form id="ltc-dialog-rename-form">
                <ltc-input name="title" value="Draft"></ltc-input>
                <ltc-checkbox name="pinned" checked>Pinned</ltc-checkbox>
            </form>
            <ltc-button data-slot="footer" type="submit" form="ltc-dialog-rename-form"
                name="action" value="save">Save</ltc-button>
        </ltc-dialog>`);
        const form = el.querySelector('form');
        const button = el.querySelector('ltc-button[type="submit"]');
        let submitted;
        form.addEventListener('submit', event => {
            event.preventDefault();
            submitted = new FormData(form, event.submitter);
        });

        expect(partOf(el, 'footer').contains(button)).toBeTrue();
        expect(form.contains(button)).toBeFalse();
        expect(button.form).toBe(form);
        button.click();

        expect(submitted.get('title')).toBe('Draft');
        expect(submitted.get('pinned')).toBe('on');
        expect(submitted.get('action')).toBe('save');
    });

    it('builds once across reconnects', async () => {
        const el = mount(`<ltc-dialog label="Notice">
            <p>Body</p>
            <ltc-button data-slot="footer">OK</ltc-button>
        </ltc-dialog>`);
        el.remove();
        container.append(el);
        await new Promise(resolve => {
            requestAnimationFrame(resolve);
        });

        expect(el.querySelectorAll('dialog').length).toBe(1);
        expect(el.querySelectorAll('[data-slot="close"]').length).toBe(1);
        expect(partOf(el, 'footer').children.length).toBe(1);
    });
});
