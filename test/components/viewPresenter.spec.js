import Component from '../../src/core/LatticeComponent.js';
import ViewPresenter from '../../src/components/view/ViewPresenter.js';

class TestView extends Component.present(ViewPresenter) {}
customElements.define('test-transition-view', TestView);

const settle = () => new Promise(resolve => { setTimeout(resolve, 0); });

describe('ViewPresenter lifecycle', () => {
    let host;
    const animate = (element = host, options = {}) => element.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 100000, ...options }
    );

    beforeEach(() => {
        host = document.createElement('test-transition-view');
        host.style.display = 'block';
        host.activate = jasmine.createSpy('activate');
        host.deactivate = jasmine.createSpy('deactivate');
        document.body.append(host);
        host.active = true;
    });

    afterEach(() => {
        host.remove();
        host.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    });

    it('activates immediately and deactivates immediately without effects', () => {
        expect(host.activate).toHaveBeenCalledTimes(1);
        host.active = false;
        expect(host.deactivate).toHaveBeenCalledTimes(1);
    });

    it('waits for every host effect', async () => {
        const first = animate();
        const second = host.animate([{ transform: 'none' }, { transform: 'translateX(10px)' }], 100000);
        host.active = false;
        first.finish();
        await settle();
        expect(host.deactivate).not.toHaveBeenCalled();
        second.finish();
        await settle();
        expect(host.deactivate).toHaveBeenCalledTimes(1);
    });

    it('settles canceled effects', async () => {
        const animation = animate();
        host.active = false;
        animation.cancel();
        await settle();
        expect(host.deactivate).toHaveBeenCalledTimes(1);
    });

    it('does not run stale cleanup after a new activation and exit', async () => {
        const animation = animate();
        host.active = false;
        host.active = true;
        host.active = false;
        animation.finish();
        await settle();
        expect(host.activate).toHaveBeenCalledTimes(2);
        expect(host.deactivate).toHaveBeenCalledTimes(1);
    });

    it('invalidates cleanup on disconnect', async () => {
        const animation = animate();
        host.active = false;
        host.remove();
        document.body.append(host);
        animation.cancel();
        await settle();
        expect(host.deactivate).not.toHaveBeenCalled();
    });

    it('ignores infinite and descendant animations', () => {
        const child = document.createElement('span');
        host.append(child);
        animate(child);
        animate(host, { iterations: Infinity });
        host.active = false;
        expect(host.deactivate).toHaveBeenCalledTimes(1);
    });

    it('captures CSS transitions started by removing active', async () => {
        const style = document.createElement('style');
        style.textContent = `
            test-transition-view { opacity: 0; transition: opacity 100s; }
            test-transition-view[active] { opacity: 1; }
        `;
        host.append(style);
        // Establish the starting computed style before changing selection.
        expect(getComputedStyle(host).opacity).toBe('1');
        host.active = false;
        const animations = host.getAnimations();
        expect(animations.length).toBe(1);
        expect(host.deactivate).not.toHaveBeenCalled();
        animations.forEach(animation => animation.finish());
        await settle();
        expect(host.deactivate).toHaveBeenCalledTimes(1);
    });
});
