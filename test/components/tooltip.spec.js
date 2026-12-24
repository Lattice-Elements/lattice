import '../../src/all.js';
import LatticeComponent from '../../src/core/LatticeComponent.js';
import TooltipPresenter from '../../src/components/tooltip/TooltipPresenter.js';
import { parseDuration } from '../../src/components/tooltip/durations.js';

function wait(milliseconds) {
    return new Promise(resolve => {
        setTimeout(resolve, milliseconds);
    });
}

function press(target, key) {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

describe('ltc-tooltip', () => {
    const hosts = [];

    function mount(attributes = '', target = '<button>Target</button>', extra = '') {
        const host = document.createElement('div');
        host.innerHTML = `<ltc-tooltip content="Helpful text" ${attributes}>
            ${target}
            ${extra}
        </ltc-tooltip>`;
        document.body.append(host);
        hosts.push(host);
        return host.querySelector('ltc-tooltip');
    }

    function targetOf(tooltip) {
        return tooltip.firstElementChild;
    }

    function tipOf(tooltip) {
        return tooltip.querySelector('[role="tooltip"]');
    }

    function popupOf(tooltip) {
        return tooltip.querySelector(':scope > ltc-popup');
    }

    function isShown(tooltip) {
        return Boolean(popupOf(tooltip)?.querySelector(':scope > [popover]:popover-open'));
    }

    afterEach(() => {
        for (const host of hosts.splice(0)) host.remove();
    });

    describe('properties', () => {
        it('exposes Shoelace-compatible defaults', () => {
            const tooltip = mount();

            expect(tooltip.content).toBe('Helpful text');
            expect(tooltip.placement).toBe('top');
            expect(tooltip.distance).toBe(8);
            expect(tooltip.skidding).toBe(0);
            expect(tooltip.trigger).toBe('hover focus');
            expect(tooltip.open).toBeFalse();
            expect(tooltip.disabled).toBeFalse();
        });

        it('reflects properties to attributes', () => {
            const tooltip = mount();

            tooltip.open = true;
            tooltip.trigger = 'click';
            tooltip.placement = 'bottom';

            expect(tooltip.hasAttribute('open')).toBeTrue();
            expect(tooltip.getAttribute('trigger')).toBe('click');
            expect(tooltip.getAttribute('placement')).toBe('bottom');
        });

        it('replays properties assigned before upgrade', () => {
            const element = document.createElement('ltc-tooltip-replay');
            element.content = 'Replayed';
            element.open = true;
            element.innerHTML = '<button>Target</button>';
            const host = document.createElement('div');
            host.append(element);
            document.body.append(host);
            hosts.push(host);

            class Replayed extends LatticeComponent.present(TooltipPresenter) {
                static defaultTagName = 'ltc-tooltip';
            }
            customElements.define('ltc-tooltip-replay', Replayed);

            expect(tipOf(element).textContent).toBe('Replayed');
            expect(isShown(element)).toBeTrue();
        });
    });

    describe('content and accessibility', () => {
        it('describes its target with the tooltip text', () => {
            const tooltip = mount();
            const tip = tipOf(tooltip);

            expect(tip.textContent).toBe('Helpful text');
            expect(tip.id).toMatch(/^ltc-tooltip/);
            expect(targetOf(tooltip).getAttribute('aria-describedby')).toBe(tip.id);
        });

        it('keeps existing descriptions on the target', () => {
            const tooltip = mount('', '<button aria-describedby="hint">Target</button>');

            expect(targetOf(tooltip).getAttribute('aria-describedby'))
                .toBe(`hint ${tipOf(tooltip).id}`);
        });

        it('describes the native button of an ltc-button target', () => {
            const tooltip = mount('', '<ltc-button>Target</ltc-button>');
            const button = targetOf(tooltip).querySelector(':scope > button');

            expect(button.getAttribute('aria-describedby')).toBe(tipOf(tooltip).id);
        });

        it('gives each tooltip a unique id', () => {
            const first = mount();
            const second = mount();

            expect(tipOf(first).id).not.toBe(tipOf(second).id);
        });

        it('updates its text when content changes', () => {
            const tooltip = mount();

            tooltip.content = 'Changed';

            expect(tipOf(tooltip).textContent).toBe('Changed');
        });

        it('prefers slotted content over the content attribute', () => {
            const content = '<span data-slot="content"><strong>Rich</strong> text</span>';
            const tooltip = mount('', '<button>Target</button>', content);

            expect(tipOf(tooltip).textContent.trim()).toBe('Rich text');
            expect(targetOf(tooltip).tagName).toBe('BUTTON');
        });
    });

    describe('showing and hiding', () => {
        it('creates its popup only when first shown', () => {
            const tooltip = mount();
            expect(popupOf(tooltip)).toBeNull();

            tooltip.show();

            expect(isShown(tooltip)).toBeTrue();
            expect(popupOf(tooltip).anchor).toBe(targetOf(tooltip));
            expect(popupOf(tooltip).arrow).toBeTrue();

            tooltip.hide();
            expect(isShown(tooltip)).toBeFalse();
        });

        it('opens at upgrade when the open attribute is present', () => {
            const tooltip = mount('open');

            expect(isShown(tooltip)).toBeTrue();
        });

        it('forwards positioning to its popup', () => {
            const tooltip = mount('placement="bottom" distance="4" skidding="2" open');
            const popup = popupOf(tooltip);

            expect(popup.placement).toBe('bottom');
            expect(popup.distance).toBe(4);
            expect(popup.skidding).toBe(2);

            tooltip.placement = 'left';
            expect(popup.placement).toBe('left');
        });

        it('emits ltc-show and ltc-hide', () => {
            const tooltip = mount();
            const events = [];
            tooltip.addEventListener('ltc-show', () => events.push('show'));
            tooltip.addEventListener('ltc-hide', () => events.push('hide'));

            tooltip.show();
            tooltip.hide();

            expect(events).toEqual(['show', 'hide']);
        });

        it('does not show while disabled and hides when disabled', () => {
            const tooltip = mount('disabled');

            tooltip.show();
            expect(tooltip.open).toBeFalse();

            tooltip.disabled = false;
            tooltip.show();
            tooltip.disabled = true;
            expect(isShown(tooltip)).toBeFalse();
        });

        it('hides on Escape', () => {
            const tooltip = mount('open');

            press(document.body, 'Escape');

            expect(tooltip.open).toBeFalse();
        });

        it('builds once and keeps hiding on Escape across reconnects', () => {
            const tooltip = mount('open');
            const parent = tooltip.parentElement;

            tooltip.remove();
            press(document.body, 'Escape');
            expect(tooltip.open).toBeTrue();

            parent.append(tooltip);
            expect(tooltip.querySelectorAll('[role="tooltip"]').length).toBe(1);
            expect(tooltip.querySelectorAll('ltc-popup').length).toBe(1);
            press(document.body, 'Escape');
            expect(tooltip.open).toBeFalse();
        });
    });

    describe('triggers', () => {
        it('shows on focus and hides on blur', () => {
            const tooltip = mount();

            targetOf(tooltip).focus();
            expect(tooltip.open).toBeTrue();

            targetOf(tooltip).blur();
            expect(tooltip.open).toBeFalse();
        });

        it('shows on hover after the show delay and hides on mouseout', async () => {
            const tooltip = mount('style="--ltc-tooltip-show-delay: 20ms"');
            const target = targetOf(tooltip);

            target.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
            expect(tooltip.open).toBeFalse();
            await wait(40);
            expect(tooltip.open).toBeTrue();

            target.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }));
            await wait(10);
            expect(tooltip.open).toBeFalse();
        });

        it('cancels a pending show when the pointer leaves first', async () => {
            const tooltip = mount('style="--ltc-tooltip-show-delay: 20ms"');
            const target = targetOf(tooltip);

            target.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
            target.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }));
            await wait(40);

            expect(tooltip.open).toBeFalse();
        });

        it('toggles on click with the click trigger and ignores focus', () => {
            const tooltip = mount('trigger="click"');

            targetOf(tooltip).focus();
            expect(tooltip.open).toBeFalse();

            targetOf(tooltip).click();
            expect(tooltip.open).toBeTrue();
            targetOf(tooltip).click();
            expect(tooltip.open).toBeFalse();
        });

        it('ignores user actions with the manual trigger', () => {
            const tooltip = mount('trigger="manual"');

            targetOf(tooltip).focus();
            targetOf(tooltip).click();

            expect(tooltip.open).toBeFalse();
        });
    });
});

describe('parseDuration', () => {
    it('reads milliseconds and seconds and falls back to zero', () => {
        expect(parseDuration(' 150ms')).toBe(150);
        expect(parseDuration('0.25s')).toBe(250);
        expect(parseDuration('')).toBe(0);
        expect(parseDuration('fast')).toBe(0);
    });
});
