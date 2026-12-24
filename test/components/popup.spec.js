import '../../src/all.js';
import LatticeComponent from '../../src/core/LatticeComponent.js';
import PopupPresenter from '../../src/components/popup/PopupPresenter.js';

const ANCHOR_STYLE = 'position: fixed; left: 200px; top: 200px; width: 100px; height: 30px;';

function repositioned(popup) {
    return new Promise(resolve => {
        popup.addEventListener('ltc-reposition', resolve, { once: true });
    });
}

function surfaceOf(popup) {
    return popup.querySelector(':scope > [popover]');
}

function bodyOf(popup) {
    return surfaceOf(popup).querySelector(':scope > [data-slot="body"]');
}

function isOpen(popup) {
    return surfaceOf(popup).matches(':popover-open');
}

function scrolled(element) {
    return new Promise(resolve => {
        element.addEventListener('scroll', resolve, { once: true });
    });
}

describe('ltc-popup', () => {
    const hosts = [];

    function mount(markup) {
        const host = document.createElement('div');
        host.innerHTML = markup;
        document.body.append(host);
        hosts.push(host);
        return host.querySelector('ltc-popup');
    }

    function popupMarkup(attributes = '', content = 'Popup content') {
        return `<ltc-popup ${attributes}>
            <button data-slot="anchor" style="${ANCHOR_STYLE}">Anchor</button>
            <div class="content">${content}</div>
        </ltc-popup>`;
    }

    afterEach(() => {
        for (const host of hosts.splice(0)) host.remove();
    });

    describe('properties', () => {
        it('exposes Shoelace-compatible defaults', () => {
            const popup = mount(popupMarkup());

            expect(popup.active).toBeFalse();
            expect(popup.placement).toBe('top');
            expect(popup.distance).toBe(0);
            expect(popup.skidding).toBe(0);
            expect(popup.arrow).toBeFalse();
            expect(popup.arrowPlacement).toBe('anchor');
            expect(popup.arrowPadding).toBe(10);
            expect(popup.boundary).toBe('viewport');
            expect(popup.flip).toBeFalse();
            expect(popup.flipFallbackPlacements).toEqual([]);
            expect(popup.flipFallbackStrategy).toBe('best-fit');
            expect(popup.shift).toBeFalse();
            expect(popup.autoSize).toBeNull();
            expect(popup.sync).toBeNull();
            expect(popup.hoverBridge).toBeFalse();
            expect(popup.anchor).toBeNull();
        });

        it('round-trips hyphenated attributes', () => {
            const popup = mount(popupMarkup());

            popup.arrowPlacement = 'start';
            popup.autoSize = 'vertical';
            popup.hoverBridge = true;
            expect(popup.getAttribute('arrow-placement')).toBe('start');
            expect(popup.getAttribute('auto-size')).toBe('vertical');
            expect(popup.hasAttribute('hover-bridge')).toBeTrue();

            popup.setAttribute('shift-padding', '12');
            popup.setAttribute('flip-fallback-placements', ' bottom  left ');
            expect(popup.shiftPadding).toBe(12);
            expect(popup.flipFallbackPlacements).toEqual(['bottom', 'left']);

            popup.flipFallbackPlacements = ['right', 'top'];
            expect(popup.getAttribute('flip-fallback-placements')).toBe('right top');
        });

        it('replays properties assigned before upgrade', async () => {
            const tag = 'ltc-test-popup-replay';
            const popup = document.createElement(tag);
            popup.innerHTML = `<button data-slot="anchor" style="${ANCHOR_STYLE}">A</button>
                <div>Content</div>`;
            popup.placement = 'bottom';
            popup.active = true;
            customElements.define(tag, class extends LatticeComponent.present(PopupPresenter) {});
            const host = document.createElement('div');
            host.append(popup);
            hosts.push(host);
            const positioned = repositioned(popup);
            document.body.append(host);
            await positioned;

            expect(isOpen(popup)).toBeTrue();
            expect(popup.getAttribute('data-current-placement')).toBe('bottom');
        });
    });

    describe('structure', () => {
        it('keeps the anchor in place and moves content into a manual popover', () => {
            const popup = mount(popupMarkup());
            const surface = surfaceOf(popup);

            expect(popup.querySelector(':scope > [data-slot="anchor"]')).not.toBeNull();
            expect(surface.getAttribute('popover')).toBe('manual');
            expect(bodyOf(popup).querySelector('.content').textContent).toBe('Popup content');
            expect(popup.querySelectorAll('[popover]').length).toBe(1);
        });

        it('stays hidden until active', () => {
            const popup = mount(popupMarkup());

            expect(isOpen(popup)).toBeFalse();
        });

        it('keeps a single popover across reconnects and reopens while active', async () => {
            const popup = mount(popupMarkup('active placement="bottom"'));
            await repositioned(popup);
            const parent = popup.parentElement;

            popup.remove();
            expect(isOpen(popup)).toBeFalse();
            const positioned = repositioned(popup);
            parent.append(popup);
            await positioned;

            expect(isOpen(popup)).toBeTrue();
            expect(popup.querySelectorAll('[popover]').length).toBe(1);
        });
    });

    describe('positioning', () => {
        it('places the popup at its placement and distance from the anchor', async () => {
            const popup = mount(popupMarkup('active placement="bottom" distance="8"'));
            await repositioned(popup);
            const anchor = popup.querySelector('[data-slot="anchor"]').getBoundingClientRect();
            const surface = surfaceOf(popup).getBoundingClientRect();

            expect(isOpen(popup)).toBeTrue();
            expect(surface.top).toBeCloseTo(anchor.bottom + 8, 0);
            expect(surface.left + surface.width / 2).toBeCloseTo(anchor.left + anchor.width / 2, 0);
            expect(popup.getAttribute('data-current-placement')).toBe('bottom');
        });

        it('hides the popup and clears its placement when deactivated', async () => {
            const popup = mount(popupMarkup('active'));
            await repositioned(popup);

            popup.active = false;

            expect(isOpen(popup)).toBeFalse();
            expect(popup.hasAttribute('data-current-placement')).toBeFalse();
        });

        it('repositions when a positioning property changes', async () => {
            const popup = mount(popupMarkup('active placement="bottom"'));
            await repositioned(popup);

            const positioned = repositioned(popup);
            popup.placement = 'right';
            await positioned;

            expect(popup.getAttribute('data-current-placement')).toBe('right');
        });

        it('repositions on demand', async () => {
            const popup = mount(popupMarkup('active'));
            await repositioned(popup);

            const positioned = repositioned(popup);
            popup.reposition();

            await expectAsync(positioned).toBeResolved();
        });

        it('anchors to an element id', async () => {
            const host = document.createElement('div');
            host.innerHTML = `<button id="popup-external-anchor" style="${ANCHOR_STYLE}">A</button>
                <ltc-popup anchor="popup-external-anchor" placement="bottom" active>
                    Content
                </ltc-popup>`;
            const popup = host.querySelector('ltc-popup');
            const positioned = repositioned(popup);
            document.body.append(host);
            hosts.push(host);
            await positioned;
            const surface = surfaceOf(popup).getBoundingClientRect();

            expect(surface.top).toBeCloseTo(230, 0);
        });

        it('anchors to a virtual element', async () => {
            const popup = mount('<ltc-popup placement="bottom-start">Content</ltc-popup>');
            popup.anchor = { getBoundingClientRect: () => new DOMRect(120, 140, 0, 0) };
            const positioned = repositioned(popup);
            popup.active = true;
            await positioned;
            const surface = surfaceOf(popup).getBoundingClientRect();

            expect(surface.left).toBeCloseTo(120, 0);
            expect(surface.top).toBeCloseTo(140, 0);
        });

        it('flips to the opposite side when the preferred side does not fit', async () => {
            const popup = mount(`<ltc-popup placement="bottom" flip active>
                <button data-slot="anchor"
                    style="position: fixed; left: 200px; bottom: 4px; height: 30px;">A</button>
                <div style="height: 120px;">Content</div>
            </ltc-popup>`);
            await repositioned(popup);

            expect(popup.getAttribute('data-current-placement')).toBe('top');
        });

        it('escapes clipping and transformed ancestors through the top layer', async () => {
            const host = document.createElement('div');
            host.style.cssText = 'position: fixed; left: 50px; top: 50px; width: 40px; '
                + 'height: 40px; overflow: hidden; transform: translateX(10px);';
            host.innerHTML = `<ltc-popup placement="bottom-start" active>
                <span data-slot="anchor" style="display: block; width: 20px; height: 20px;"></span>
                <div class="content" style="width: 200px; height: 50px;">Content</div>
            </ltc-popup>`;
            const popup = host.querySelector('ltc-popup');
            const positioned = repositioned(popup);
            document.body.append(host);
            hosts.push(host);
            await positioned;
            const anchor = popup.querySelector('[data-slot="anchor"]').getBoundingClientRect();
            const surface = surfaceOf(popup).getBoundingClientRect();
            const content = popup.querySelector('.content');

            expect(surface.left).toBeCloseTo(anchor.left, 0);
            expect(surface.top).toBeCloseTo(anchor.bottom, 0);
            expect(content.contains(document.elementFromPoint(surface.right - 5, surface.bottom - 5)))
                .toBeTrue();
        });

        it('stays inside the anchor scroll container with the scroll boundary', async () => {
            const host = document.createElement('div');
            host.style.cssText = 'position: fixed; left: 100px; top: 100px; width: 200px; '
                + 'height: 200px; overflow: auto;';
            host.innerHTML = `<ltc-popup placement="bottom-start" boundary="scroll" shift active>
                <span data-slot="anchor"
                    style="display: block; margin-left: 150px; width: 20px; height: 20px;"></span>
                <div style="width: 120px; height: 20px;">Content</div>
            </ltc-popup>`;
            const popup = host.querySelector('ltc-popup');
            const positioned = repositioned(popup);
            document.body.append(host);
            hosts.push(host);
            await positioned;
            const container = host.getBoundingClientRect();
            const surface = surfaceOf(popup).getBoundingClientRect();

            expect(surface.right).toBeLessThanOrEqual(container.right - host.offsetWidth + host.clientWidth + 1);
        });

        it('is clipped by the anchor scroll container with the scroll boundary', async () => {
            const host = document.createElement('div');
            host.style.cssText = 'position: fixed; left: 100px; top: 100px; width: 200px; '
                + 'height: 200px; overflow: hidden;';
            host.innerHTML = `<ltc-popup placement="bottom-start" boundary="scroll" active>
                <span data-slot="anchor"
                    style="display: block; margin-top: 150px; width: 20px; height: 20px;"></span>
                <div style="width: 120px; height: 80px;">Content</div>
            </ltc-popup>`;
            const popup = host.querySelector('ltc-popup');
            const positioned = repositioned(popup);
            document.body.append(host);
            hosts.push(host);
            await positioned;

            expect(surfaceOf(popup).style.clipPath).toBe('inset(0px 0px 50px)');

            const cleared = repositioned(popup);
            popup.boundary = 'viewport';
            await cleared;
            expect(surfaceOf(popup).style.clipPath).toBe('');
        });

        it('hides the popup while its anchor is scrolled out of view', async () => {
            const host = document.createElement('div');
            host.style.cssText = 'position: fixed; left: 100px; top: 100px; width: 200px; '
                + 'height: 100px; overflow: auto;';
            host.innerHTML = `<ltc-popup placement="bottom" active>
                <span data-slot="anchor" style="display: block; height: 20px;"></span>
                <div>Content</div>
            </ltc-popup>
            <div style="height: 400px;"></div>`;
            const popup = host.querySelector('ltc-popup');
            const positioned = repositioned(popup);
            document.body.append(host);
            hosts.push(host);
            await positioned;
            expect(popup.hasAttribute('data-anchor-hidden')).toBeFalse();

            const hidden = repositioned(popup);
            host.scrollTop = 200;
            await hidden;

            expect(popup.hasAttribute('data-anchor-hidden')).toBeTrue();
            expect(getComputedStyle(surfaceOf(popup)).visibility).toBe('hidden');
        });

        it('matches the anchor width with sync', async () => {
            const popup = mount(popupMarkup('active placement="bottom" sync="width"'));
            await repositioned(popup);

            expect(surfaceOf(popup).getBoundingClientRect().width).toBeCloseTo(100, 0);
            expect(bodyOf(popup).getBoundingClientRect().width).toBeCloseTo(100, 0);

            const synced = repositioned(popup);
            popup.sync = 'height';
            await synced;
            expect(bodyOf(popup).getBoundingClientRect().height).toBeCloseTo(30, 0);

            popup.sync = null;
            expect(surfaceOf(popup).style.width).toBe('');
        });

        it('grows to the anchor width without shrinking with min-width sync', async () => {
            const popup = mount(popupMarkup(
                'active placement="bottom" sync="min-width"',
                '<div style="width: 40px;">Narrow</div>'
            ));
            await repositioned(popup);

            expect(surfaceOf(popup).getBoundingClientRect().width).toBeCloseTo(100, 0);

            const widened = repositioned(popup);
            popup.querySelector('[style*="width: 40px"]').style.width = '180px';
            popup.reposition();
            await widened;
            expect(surfaceOf(popup).getBoundingClientRect().width).toBeCloseTo(180, 0);

            popup.sync = null;
            expect(surfaceOf(popup).style.minWidth).toBe('');
        });
    });

    describe('arrow', () => {
        it('adds an arrow on the side facing the anchor and removes it when unset', async () => {
            const popup = mount(popupMarkup('active placement="bottom" arrow'));
            await repositioned(popup);
            const arrow = surfaceOf(popup).querySelector(':scope > .ltc-arrow');

            expect(arrow).not.toBeNull();
            expect(arrow.style.top).toContain('--ltc-popup-arrow-size-diagonal');
            expect(arrow.style.left).toMatch(/px$/);

            popup.arrow = false;
            expect(surfaceOf(popup).querySelector('.ltc-arrow')).toBeNull();
        });

        it('aligns the arrow to the popup start with arrow-placement', async () => {
            const popup = mount(popupMarkup('active placement="bottom" arrow arrow-placement="start"'));
            await repositioned(popup);
            const arrow = surfaceOf(popup).querySelector(':scope > .ltc-arrow');

            expect(arrow.style.left).toContain('10px');
            expect(arrow.style.right).toBe('');
        });
    });

    describe('hover bridge', () => {
        it('fills the gap between the anchor and the popup', async () => {
            const popup = mount(popupMarkup('active placement="bottom" distance="10" hover-bridge'));
            await repositioned(popup);
            const bridge = surfaceOf(popup).querySelector(':scope > [data-hover-bridge]');

            expect(bridge.style.clipPath).toContain('polygon(200px 230px, 300px 230px');
            expect(document.elementFromPoint(250, 235)).toBe(bridge);

            const positioned = repositioned(popup);
            popup.hoverBridge = false;
            await positioned;
            expect(bridge.isConnected).toBeFalse();
        });
    });

    describe('overflow', () => {
        const tallContent = Array.from({ length: 80 }, (_, index) =>
            `<div style="height: 24px;">Item ${index}</div>`).join('');

        async function mountTall() {
            const popup = mount(popupMarkup('active placement="bottom" auto-size="vertical"', tallContent));
            await repositioned(popup);
            return popup;
        }

        function scrollButton(popup, direction) {
            return surfaceOf(popup).querySelector(`:scope > [data-scroll="${direction}"]`);
        }

        it('limits the popup to the available height', async () => {
            const popup = await mountTall();
            const surface = surfaceOf(popup).getBoundingClientRect();

            expect(surface.bottom).toBeLessThanOrEqual(innerHeight + 1);
            expect(bodyOf(popup).scrollHeight).toBeGreaterThan(bodyOf(popup).clientHeight);
        });

        it('shows scroll buttons only toward hidden content', async () => {
            const popup = await mountTall();
            const body = bodyOf(popup);

            expect(scrollButton(popup, 'up').hidden).toBeTrue();
            expect(scrollButton(popup, 'down').hidden).toBeFalse();

            const atEnd = scrolled(body);
            body.scrollTop = body.scrollHeight;
            await atEnd;

            expect(scrollButton(popup, 'up').hidden).toBeFalse();
            expect(scrollButton(popup, 'down').hidden).toBeTrue();
        });

        it('scrolls while the pointer rests on a scroll button', async () => {
            const popup = await mountTall();
            const body = bodyOf(popup);

            const moved = scrolled(body);
            scrollButton(popup, 'down').dispatchEvent(new PointerEvent('pointerenter'));
            await moved;
            scrollButton(popup, 'down').dispatchEvent(new PointerEvent('pointerleave'));

            expect(body.scrollTop).toBeGreaterThan(0);
        });

        it('scrolls the content when the wheel turns over a scroll button', async () => {
            const popup = await mountTall();
            const body = bodyOf(popup);

            const moved = scrolled(body);
            scrollButton(popup, 'down').dispatchEvent(new WheelEvent('wheel', {
                deltaY: 48,
                cancelable: true,
            }));
            await moved;

            expect(body.scrollTop).toBe(48);
        });

        it('does not create scroll buttons for content that fits', async () => {
            const popup = mount(popupMarkup('active placement="bottom" auto-size="vertical"'));
            await repositioned(popup);

            expect(scrollButton(popup, 'down')).toBeNull();
        });
    });
});
