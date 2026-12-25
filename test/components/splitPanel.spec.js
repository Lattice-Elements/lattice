import LatticeComponent from '../../src/core/LatticeComponent.js';
import SplitPanelPresenter from '../../src/components/split-panel/SplitPanelPresenter.js';
import '../../src/all.js';

describe('ltc-split-panel', () => {
    let container;

    afterEach(() => container?.remove());

    function mount(attributes = '', style = 'width: 600px; height: 300px') {
        container = document.createElement('div');
        container.innerHTML = `<ltc-split-panel ${attributes} style="${style}">
            <div data-slot="start">Start</div>
            <div data-slot="end">End</div>
        </ltc-split-panel>`;
        document.body.append(container);
        return container.firstElementChild;
    }

    function dividerOf(el) {
        return el.querySelector(':scope > [role="separator"]');
    }

    function panel(el, slot) {
        return el.querySelector(`:scope > [data-slot="${slot}"]`).getBoundingClientRect();
    }

    function press(el, key, options = {}) {
        const event = new KeyboardEvent('keydown', {
            key, bubbles: true, cancelable: true, ...options,
        });
        dividerOf(el).dispatchEvent(event);
        return event;
    }

    function pointer(el, type, clientX, clientY = 0) {
        dividerOf(el).dispatchEvent(new PointerEvent(type, {
            bubbles: true, cancelable: true, pointerId: 1, button: 0, clientX, clientY,
        }));
    }

    function drag(el, clientX, clientY = 0) {
        pointer(el, 'pointerdown', clientX, clientY);
        pointer(el, 'pointermove', clientX, clientY);
        pointer(el, 'pointerup', clientX, clientY);
    }

    function nextFrame() {
        return new Promise(resolve => {
            requestAnimationFrame(() => requestAnimationFrame(resolve));
        });
    }

    function record(el) {
        const positions = [];
        el.addEventListener('ltc-reposition', () => positions.push(el.position));
        return positions;
    }

    it('places the panels around a focusable separator', () => {
        const el = mount('position="40"');
        const divider = dividerOf(el);
        const start = el.querySelector('[data-slot="start"]');

        expect([...el.children].map(child => child.dataset.slot ?? child.role))
            .toEqual(['start', 'separator', 'end']);
        expect(divider.getAttribute('tabindex')).toBe('0');
        expect(divider.getAttribute('aria-valuenow')).toBe('40');
        expect(divider.getAttribute('aria-valuemin')).toBe('0');
        expect(divider.getAttribute('aria-valuemax')).toBe('100');
        expect(divider.getAttribute('aria-label')).toBe('Resize');
        expect(divider.getAttribute('aria-orientation')).toBe('vertical');
        expect(divider.getAttribute('aria-controls')).toBe(start.id);
        expect(start.id).not.toBe('');
    });

    it('sizes the start panel from the position', () => {
        const el = mount('position="40"');

        expect(panel(el, 'start').width).toBe(238);
        expect(dividerOf(el).getBoundingClientRect().width).toBe(4);
        expect(panel(el, 'end').width).toBe(358);
        el.position = 150;
        expect(el.position).toBe(100);
        expect(panel(el, 'end').width).toBe(0);
    });

    it('defaults to an even split', () => {
        const el = mount();

        expect(el.position).toBe(50);
        expect(panel(el, 'start').width).toBe(298);
    });

    it('puts the start panel on the right in right-to-left text', () => {
        const el = mount('position="40" dir="rtl"');

        expect(panel(el, 'start').right).toBe(el.getBoundingClientRect().right);
        expect(panel(el, 'start').width).toBe(238);
    });

    it('stacks the panels when vertical', () => {
        const el = mount('position="40" vertical');

        expect(panel(el, 'start').height).toBe(118);
        expect(panel(el, 'start').width).toBe(600);
        expect(dividerOf(el).getAttribute('aria-orientation')).toBe('horizontal');
    });

    it('measures the position from the end panel when it is primary', () => {
        const el = mount('position="40" primary="end"');
        const end = el.querySelector('[data-slot="end"]');

        expect(panel(el, 'end').width).toBe(238);
        expect(dividerOf(el).getAttribute('aria-controls')).toBe(end.id);
    });

    it('moves the divider with the arrow keys', () => {
        const el = mount('position="40"');
        const positions = record(el);

        expect(press(el, 'ArrowRight').defaultPrevented).toBeTrue();
        press(el, 'ArrowRight', { shiftKey: true });
        press(el, 'ArrowLeft');
        press(el, 'ArrowDown');

        expect(positions).toEqual([41, 51, 50]);
        expect(dividerOf(el).getAttribute('aria-valuenow')).toBe('50');
    });

    it('moves the divider in the direction of the arrow in every layout', () => {
        const rtl = mount('position="40" dir="rtl"');
        press(rtl, 'ArrowLeft');
        expect(rtl.position).toBe(41);
        container.remove();

        const end = mount('position="40" primary="end"');
        press(end, 'ArrowRight');
        expect(end.position).toBe(39);
        container.remove();

        const vertical = mount('position="40" vertical');
        press(vertical, 'ArrowDown');
        press(vertical, 'ArrowRight');
        expect(vertical.position).toBe(41);
    });

    it('jumps to the ends with Home and End and collapses with Enter', () => {
        const el = mount('position="40"');

        press(el, 'End');
        expect(el.position).toBe(100);
        press(el, 'Home');
        expect(el.position).toBe(0);
        el.position = 40;
        press(el, 'Enter');
        expect(el.position).toBe(0);
        press(el, 'Enter');
        expect(el.position).toBe(40);
    });

    it('stops at --ltc-split-panel-min and --ltc-split-panel-max', () => {
        const el = mount('position="50"', `width: 600px; height: 300px;
            --ltc-split-panel-min: 60px; --ltc-split-panel-max: 70%;`);

        press(el, 'End');
        expect(el.position).toBe(70.33);
        expect(dividerOf(el).getAttribute('aria-valuenow')).toBe('70.33');
        press(el, 'ArrowLeft');
        expect(el.position).toBe(69.33);
        press(el, 'Home');
        expect(el.position).toBe(10.33);
    });

    it('emits ltc-reposition for every change with its source', () => {
        const el = mount('position="40"');
        const sources = [];
        el.addEventListener('ltc-reposition', event => {
            sources.push([event.detail.source, el.position]);
        });

        el.position = 60;
        el.positionInPixels = 120;
        press(el, 'Enter');
        press(el, 'Enter');
        press(el, 'Home');
        press(el, 'Home');
        drag(el, el.getBoundingClientRect().left + 300);

        expect(sources).toEqual([
            ['api', 60], ['api', 20], ['keyboard', 0], ['keyboard', 20], ['keyboard', 0],
            ['pointer', 50],
        ]);
    });

    it('does not emit ltc-reposition while it builds', () => {
        const events = [];
        const listener = event => events.push(event);
        document.addEventListener('ltc-reposition', listener);
        mount('position="30" position-in-pixels="120"');
        document.removeEventListener('ltc-reposition', listener);

        expect(events).toEqual([]);
    });

    it('follows the pointer while the divider is dragged', () => {
        const el = mount('position="40"');
        const { left } = el.getBoundingClientRect();
        const positions = record(el);

        drag(el, left + 300);
        expect(el.position).toBe(50);
        pointer(el, 'pointermove', left + 450);

        expect(el.position).toBe(50);
        expect(positions).toEqual([50]);
    });

    it('snaps to fixed and repeating snap points within the threshold', () => {
        const el = mount('snap="100px repeat(25%)"');
        const { left } = el.getBoundingClientRect();

        drag(el, left + 108);
        expect(el.position).toBe(16.67);
        drag(el, left + 280);
        expect(el.position).toBe(46.67);
        drag(el, left + 295);
        expect(el.position).toBe(50);
        el.snapThreshold = 30;
        drag(el, left + 125);
        expect(el.position).toBe(16.67);
    });

    it('snaps with a snap function and ignores unrecognized snap points', () => {
        const el = mount();
        const { left } = el.getBoundingClientRect();
        const requests = [];
        spyOn(console, 'warn');
        el.snap = request => {
            requests.push(request);
            return Math.round(request.pos / 200) * 200;
        };

        drag(el, left + 250);
        expect(el.position).toBe(33.33);
        expect(requests[0]).toEqual(jasmine.objectContaining({
            pos: 250, size: 600, snapThreshold: 12, isRtl: false, vertical: false,
        }));
        expect(el.hasAttribute('snap')).toBeFalse();
        el.snap = 'nearby 150px';
        drag(el, left + 140);
        expect(el.position).toBe(25);
        expect(console.warn).toHaveBeenCalledTimes(1);
    });

    it('ignores the keyboard and pointer while disabled', () => {
        const el = mount('position="40" disabled');
        const { left } = el.getBoundingClientRect();

        expect(dividerOf(el).hasAttribute('tabindex')).toBeFalse();
        press(el, 'ArrowRight');
        drag(el, left + 300);
        expect(el.position).toBe(40);
        el.disabled = false;
        expect(dividerOf(el).getAttribute('tabindex')).toBe('0');
    });

    it('lets the other panel fill the split while a panel is hidden', () => {
        const el = mount('position="40"');
        const end = el.querySelector('[data-slot="end"]');

        end.hidden = true;
        expect(panel(el, 'start').width).toBe(600);
        expect(getComputedStyle(dividerOf(el)).display).toBe('none');
        end.hidden = false;
        expect(panel(el, 'start').width).toBe(238);
        el.querySelector('[data-slot="start"]').hidden = true;
        expect(panel(el, 'end').width).toBe(600);
    });

    it('converts position-in-pixels to a position', async () => {
        const el = mount('position-in-pixels="150"');

        expect(el.position).toBe(25);
        expect(el.positionInPixels).toBe(150);
        container.style.display = 'none';
        el.positionInPixels = 300;
        expect(el.positionInPixels).toBe(300);
        container.style.display = '';
        await nextFrame();

        expect(el.position).toBe(50);
    });

    it('keeps the primary panel size when the split panel resizes', async () => {
        const el = mount('position="50" primary="start"');
        await nextFrame();
        const sources = [];
        el.addEventListener('ltc-reposition', event => sources.push(event.detail.source));

        el.style.width = '800px';
        await nextFrame();
        expect(el.position).toBe(37.5);
        expect(sources).toEqual(['resize']);
        expect(panel(el, 'start').width).toBe(298);
        el.primary = null;
        el.style.width = '600px';
        await nextFrame();
        expect(el.position).toBe(37.5);
    });

    it('restores the primary panel size after the split panel shrinks below it', async () => {
        const el = mount('position-in-pixels="500" primary="start"');

        el.style.width = '300px';
        await nextFrame();
        expect(el.position).toBe(100);
        el.style.width = '800px';
        await nextFrame();

        expect(el.position).toBeCloseTo(62.5, 5);
    });

    it('places divider content inside the separator', () => {
        container = document.createElement('div');
        container.innerHTML = `<ltc-split-panel>
            <div data-slot="start">Start</div>
            <span data-slot="divider">⋮</span>
            <div data-slot="end">End</div>
        </ltc-split-panel>`;
        document.body.append(container);
        const el = container.firstElementChild;

        expect(dividerOf(el).textContent).toBe('⋮');
    });

    it('replays properties assigned before custom-element upgrade', () => {
        const tag = 'ltc-test-split-panel-replay';
        const el = document.createElement(tag);
        el.position = 30;
        el.vertical = true;
        el.disabled = true;
        customElements.define(tag, class extends LatticeComponent.present(
            SplitPanelPresenter
        ) {});
        container = document.createElement('div');
        container.append(el);
        document.body.append(container);

        expect(el.getAttribute('position')).toBe('30');
        expect(el.hasAttribute('vertical')).toBeTrue();
        expect(dividerOf(el).hasAttribute('tabindex')).toBeFalse();
    });

    it('builds once and stops observing across reconnects', async () => {
        const el = mount('position="50" primary="start"');

        el.remove();
        el.style.width = '800px';
        container.append(el);
        await nextFrame();

        expect(el.querySelectorAll(':scope > [role="separator"]').length).toBe(1);
        expect(el.position).toBe(37.5);
    });
});
