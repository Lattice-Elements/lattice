import BadgePresenter from '../../src/components/badge/BadgePresenter.js';
import LatticeComponent from '../../src/core/LatticeComponent.js';
import '../../src/all.js';

describe('ltc-badge', () => {
    let container;

    function mount(markup) {
        container = document.createElement('div');
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    afterEach(() => container?.remove());

    it('round-trips pulse between its attribute and property', () => {
        const badge = mount('<ltc-badge pulse>1</ltc-badge>');
        expect(badge.pulse).toBeTrue();

        badge.pulse = false;
        expect(badge.hasAttribute('pulse')).toBeFalse();

        badge.pulse = true;
        expect(badge.getAttribute('pulse')).toBe('');
    });

    it('pulses in its own color only while pulse is set', () => {
        const badge = mount('<ltc-badge color="danger">1</ltc-badge>');
        expect(getComputedStyle(badge).animationName).toBe('none');

        badge.pulse = true;
        const [animation] = badge.getAnimations();
        expect(animation.animationName).toBe('ltc-badge-pulse');
        animation.pause();
        animation.currentTime = 0;
        expect(getComputedStyle(badge).boxShadow).toContain(getComputedStyle(badge).backgroundColor);
    });

    it('replays pulse assigned before upgrade', () => {
        const tag = 'ltc-test-badge-replay';
        const badge = document.createElement(tag);
        badge.pulse = true;
        customElements.define(tag, class extends LatticeComponent.present(BadgePresenter) {});
        container = document.createElement('div');
        container.append(badge);
        document.body.append(container);
        expect(badge.hasAttribute('pulse')).toBeTrue();
    });
});
