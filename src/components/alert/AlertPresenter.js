import ComponentPresenter from '../../core/ComponentPresenter.js';
import BodyText from '../../mixins/BodyText.js';
import Closable from '../../mixins/Closable.js';
import Localized from '../../mixins/Localized.js';
import {
    Countdown,
    Duration,
    ProgressColor,
    ReflectedOpen,
} from '../../mixins/properties.js';
import styles from './alert.css';

export default class AlertPresenter extends ComponentPresenter.with(
    BodyText,
    Closable,
    Countdown,
    Duration,
    Localized,
    ProgressColor,
    ReflectedOpen,
) {
    static marker = 'ltc-alert';
    static styles = styles;

    static get methods() {
        return ['show', 'hide'];
    }

    constructor(host) {
        super(host);

        this.watch('open', () => {
            return this.open
                ? this.onShow()
                : this.onHide();
        });

        host.addEventListener('mouseenter', () => this.stopAutoHide());
        host.addEventListener('mouseleave', () => this.resumeAutoHide());
        host.addEventListener('focusin', () => this.stopAutoHide());
        host.addEventListener('focusout', () => this.resumeAutoHide());
    }

    get slots() {
        return {
            icon: null,
            body: () => this.createBodySlot('div')
        };
    }

    get managedChildNodes() {
        return [this.body, this.state.closeButton];
    }

    createCloseButton() {
        const button = super.createCloseButton();
        button.addEventListener('click', () => this.hide());
        return button;
    }

    stopAutoHide() {
        clearTimeout(this.state.autoHideTimeout);
        clearInterval(this.state.remainingTimeInterval);
    }

    startAutoHide() {
        this.state.autoHideTimeout = window.setTimeout(() => {
            this.hide();
        }, this.state.remainingTime);
        this.state.remainingTimeInterval = window.setInterval(() => {
            this.state.remainingTime -= 100;
        }, 100);
    }

    restartAutoHide() {
        this.stopAutoHide();
        if (!this.open || this.duration === Infinity) return;
        this.state.remainingTime = this.duration;
        this.startAutoHide();
    }

    resumeAutoHide() {
        if (this.duration === Infinity) return;
        this.startAutoHide();
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'alert');
        if (this.state.closeButton)
            this.body.after(this.state.closeButton);
        this.restartAutoHide();
    }

    async animationsFinished() {
        await Promise.allSettled(
            this.host.getAnimations().map(animation => animation.finished)
        );
    }

    async onHide() {
        this.emit('ltc-hide');
        this.stopAutoHide();
        await this.animationsFinished();
        this.emit('ltc-after-hide');
    }

    async onShow() {
        this.emit('ltc-show');
        this.restartAutoHide();
        await this.animationsFinished();
        this.emit('ltc-after-show');
    }

    async show() {
        if (!this.open) this.open = true;
    }

    async hide() {
        if (this.open) this.open = false;
    }
};
