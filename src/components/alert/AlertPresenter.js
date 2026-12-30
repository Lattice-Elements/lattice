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
import { addToast, removeToast } from './toastStack.js';

const TOAST_DURATION = 5000;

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
        return ['show', 'hide', 'toast'];
    }

    constructor(host) {
        super(host);

        this.watch('open', () => {
            return this.open
                ? this.onShow()
                : this.onHide();
        });
        this.watch('color', () => this.updateRole());
        this.watch('countdown', () => this.syncCountdown());
        this.watch('duration', () => this.restartAutoHide());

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
        return [this.body, this.state.closeButton, this.state.countdownBar];
    }

    get countdownBar() {
        this.state.countdownBar ??= this.createCountdownBar();
        return this.state.countdownBar;
    }

    createCountdownBar() {
        const document = this.host.ownerDocument;
        const bar = document.createElement('div');
        bar.setAttribute('data-slot', 'countdown');
        bar.setAttribute('aria-hidden', 'true');
        bar.append(document.createElement('div'));
        this.host.append(bar);
        return bar;
    }

    get showsCountdown() {
        return Boolean(this.countdown) && this.autoHideDuration !== Infinity;
    }

    get countdownAnimations() {
        return this.state.countdownBar?.getAnimations({ subtree: true }) ?? [];
    }

    createCloseButton() {
        const button = super.createCloseButton();
        button.addEventListener('click', () => this.hide());
        return button;
    }

    get liveRole() {
        return this.state.toast && this.color !== 'danger' ? 'status' : 'alert';
    }

    get autoHideDuration() {
        return this.state.toast && !this.host.hasAttribute('duration')
            ? TOAST_DURATION
            : this.duration;
    }

    updateRole() {
        if (!this.state.built) return;
        this.host.setAttribute('role', this.liveRole);
    }

    stopAutoHide() {
        clearTimeout(this.state.autoHideTimeout);
        clearInterval(this.state.remainingTimeInterval);
        for (const animation of this.countdownAnimations) animation.pause();
    }

    startAutoHide() {
        for (const animation of this.countdownAnimations) animation.play();
        this.state.autoHideTimeout = window.setTimeout(() => {
            this.hide();
        }, this.state.remainingTime);
        this.state.remainingTimeInterval = window.setInterval(() => {
            this.state.remainingTime -= 100;
        }, 100);
    }

    restartAutoHide() {
        this.stopAutoHide();
        this.state.remainingTime = this.autoHideDuration;
        this.syncCountdown();
        if (!this.open || this.autoHideDuration === Infinity) return;
        this.startAutoHide();
    }

    syncCountdown() {
        if (!this.state.built) return;
        if (!this.showsCountdown && !this.state.countdownBar) return;
        const bar = this.countdownBar;
        bar.hidden = !this.showsCountdown;
        const duration = `${this.autoHideDuration}ms`;
        bar.style.setProperty('--ltc-alert-countdown-duration', duration);
        this.seekCountdown();
    }

    seekCountdown() {
        const elapsed = this.autoHideDuration - this.state.remainingTime;
        for (const animation of this.countdownAnimations) animation.currentTime = elapsed;
    }

    resumeAutoHide() {
        if (!this.open || this.autoHideDuration === Infinity) return;
        this.startAutoHide();
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', this.liveRole);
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
        this.endToast();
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

    toast() {
        if (this.state.toast) return this.state.toast.promise;
        this.state.toast = Promise.withResolvers();
        this.updateRole();
        addToast(this.host);
        this.show();
        return this.state.toast.promise;
    }

    endToast() {
        if (!this.state.toast || this.open) return;
        const { resolve } = this.state.toast;
        this.state.toast = null;
        removeToast(this.host);
        this.updateRole();
        resolve();
    }

    prepareToast(message, options = {}) {
        const { color, icon, duration = TOAST_DURATION, closable = true } = options;
        this.color = color;
        this.duration = duration;
        this.closable = closable;
        this.text = message;
        this.appendToastIcon(icon);
    }

    appendToastIcon(name) {
        if (!name) return;
        const icon = this.host.ownerDocument.createElement('ltc-icon');
        icon.dataset.slot = 'icon';
        icon.setAttribute('name', name);
        this.host.append(icon);
    }
};
