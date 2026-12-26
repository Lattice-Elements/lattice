import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Active, Value } from '../../mixins/properties.js';
import styles from './view.css';

class ViewPresenter extends ComponentPresenter.with(
    Active,
    Value,
) {
    static marker = 'ltc-view';
    static styles = styles;

    #activationVersion = 0;

    constructor(host) {
        super(host);

        this.watch('active', () => {
            const version = ++this.#activationVersion;
            if (this.active) return host.activate?.();

            const animations = this.animations;
            if (!animations.length) return host.deactivate?.();

            Promise.allSettled(
                animations.map(animation => animation.finished)
            ).then(() => {
                if (this.active || version !== this.#activationVersion) return;
                return this.host.deactivate?.();
            });
        });
    }

    get animations() {
        return this.host.getAnimations().filter(animation =>
            animation.effect?.getComputedTiming().endTime !== Infinity
        );
    }

    disconnected() {
        ++this.#activationVersion;
    }
}

export default ViewPresenter;
