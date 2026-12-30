import LatticeComponent from '../../src/core/LatticeComponent.js';
import SkeletonPresenter from '../../src/components/skeleton/SkeletonPresenter.js';
import '../../src/all.js';

describe('ltc-skeleton', () => {
    let container;

    afterEach(() => container?.remove());

    function mount(markup) {
        container = document.createElement('div');
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    it('is an empty block placeholder with a minimum height', () => {
        const el = mount('<ltc-skeleton style="--ltc-skeleton-color: red;"></ltc-skeleton>');
        const style = getComputedStyle(el);

        expect(el.effect).toBe('none');
        expect(el.hasAttribute('role')).toBeFalse();
        expect(el.childNodes.length).toBe(0);
        expect(style.display).toBe('block');
        expect(el.getBoundingClientRect().height).toBe(16);
        expect(style.backgroundColor).toBe('rgb(255, 0, 0)');
        expect(style.animationName).toBe('none');
    });

    it('takes its shape from ordinary CSS', () => {
        const el = mount(
            '<ltc-skeleton style="width: 48px; height: 48px; border-radius: 50%;"></ltc-skeleton>');
        const { width, height } = el.getBoundingClientRect();

        expect([width, height]).toEqual([48, 48]);
        expect(getComputedStyle(el).borderRadius).toBe('50%');
    });

    it('inherits its colors from an ancestor', () => {
        mount(`<div style="--ltc-skeleton-color: rgb(0, 0, 255);">
            <ltc-skeleton></ltc-skeleton>
        </div>`);

        expect(getComputedStyle(container.querySelector('ltc-skeleton')).backgroundColor)
            .toBe('rgb(0, 0, 255)');
    });

    it('animates the chosen effect', () => {
        const el = mount('<ltc-skeleton effect="pulse"></ltc-skeleton>');
        expect(el.getAnimations()[0].animationName).toBe('ltc-skeleton-pulse');

        el.effect = 'sheen';
        expect(el.getAttribute('effect')).toBe('sheen');
        expect(el.getAnimations()[0].animationName).toBe('ltc-skeleton-sheen');

        el.effect = 'none';
        expect(el.getAnimations().length).toBe(0);
    });

    it('replays effect assigned before upgrade', () => {
        const tag = 'ltc-test-skeleton-replay';
        const el = document.createElement(tag);
        el.effect = 'sheen';
        customElements.define(tag, class extends LatticeComponent.present(SkeletonPresenter) {});
        container = document.createElement('div');
        container.append(el);
        document.body.append(container);

        expect(el.getAttribute('effect')).toBe('sheen');
    });
});
