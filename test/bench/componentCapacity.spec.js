import { componentCapacity } from '../../bench/support/component-capacity.js';

describe('componentCapacity', () => {
    it('retains the full population through settlement and two frame boundaries', async () => {
        if (!customElements.get('capacity-test'))
            customElements.define('capacity-test', class extends HTMLElement {});
        let host;
        let frames = 0;
        const originalRequestAnimationFrame = globalThis.requestAnimationFrame;
        const target = componentCapacity('test', 'synthetic', {
            markup: '<capacity-test><span></span></capacity-test>',
            createHost() {
                host = document.createElement('section');
                return host;
            },
            readyAll(elements) {
                expect(elements.length).toBe(3);
                expect(elements.every(element => element.isConnected)).toBeTrue();
            }
        });
        globalThis.requestAnimationFrame = callback => {
            frames++;
            expect(host.childElementCount).toBe(3);
            queueMicrotask(() => callback(performance.now()));
            return frames;
        };

        try {
            const result = await target.measure(3);
            expect(frames).toBe(2);
            expect(result.counts).toEqual({ fixtureRoots: 3, customElements: 3, domElements: 6 });
            expect(result.phases.constructMs).toBeGreaterThanOrEqual(0);
            expect(result.totalMs).toBeGreaterThanOrEqual(0);
            expect(host.isConnected).toBeFalse();
        } finally {
            globalThis.requestAnimationFrame = originalRequestAnimationFrame;
            host?.remove();
        }
    });

    it('removes the host when readiness fails', async () => {
        let host;
        const target = componentCapacity('test', 'failure', {
            markup: '<div></div>',
            createHost() {
                host = document.createElement('section');
                return host;
            },
            ready() {
                throw new Error('readiness failed');
            }
        });

        await expectAsync(target.measure(2)).toBeRejectedWithError('readiness failed');
        expect(host.isConnected).toBeFalse();
    });

    it('exposes unsupported fixture metadata', () => {
        const target = componentCapacity('menu', 'popup', {
            markup: '<div></div>',
            capacity: false,
            capacityReason: 'not scalable'
        });

        expect(target.supported).toBeFalse();
        expect(target.reason).toBe('not scalable');
    });

    it('rejects fixtures with unregistered custom elements', () => {
        expect(() => componentCapacity('badge', 'unregistered', {
            markup: '<unregistered-capacity-badge>Badge</unregistered-capacity-badge>'
        })).toThrowError(/unregistered custom elements: unregistered-capacity-badge/);
    });
});
