import ComponentPresenter from '../../core/ComponentPresenter.js';
import Chevron from '../../mixins/Chevron.js';
import IconSlots, { EXPAND_ICON_SLOTS } from '../../mixins/IconSlots.js';
import { Disabled, Name, Open, Summary } from '../../mixins/properties.js';
import styles from './details.css';

export default class DetailsPresenter extends ComponentPresenter.with(
    Chevron,
    Disabled,
    IconSlots,
    Name,
    Open,
    Summary,
).proxy('focus', 'blur', 'click') {
    static marker = 'ltc-details';
    static styles = styles;
    static controlSelector = 'details';
    static controlHoldsContent = true;

    static get methods() {
        return [...super.methods, 'show', 'hide'];
    }

    constructor(host) {
        super(host);
        this.control = host.ownerDocument.createElement('details');

        this.watch('open', () => {
            this.host.toggleAttribute('open', this.open);
            this.announceToggle();
        });

        this.watch('disabled', () => this.updateDisabled());

        this.watch('summary', () => this.updateSummaryText());
    }

    transferControl(provisional, authored) {
        const summary = authored.querySelector(':scope > summary');
        if (summary) this.state.summary = summary;
    }

    get managedChildNodes() {
        return [...super.managedChildNodes, this.state.summary];
    }

    bindControl() {
        this.control.addEventListener('toggle', () => {
            if (this.host.hasAttribute('open') === this.open) return;
            this.changed('open');
        });
    }

    attachChevron() {
        if (this.state.expandIcons) return;
        this.state.expandIcons = this.iconsFor(EXPAND_ICON_SLOTS, this.createChevron);
        this.state.summary.append(...this.state.expandIcons);
    }

    get slots() {
        return {
            body: () => this.createBodySlot(),
            summary: () => {
                this.state.summary ||= this.host.ownerDocument.createElement('summary');
                return this.state.summary;
            },
            'expand-icon': null,
            'collapse-icon': null,
        };
    }

    attach(key, ...nodes) {
        if (EXPAND_ICON_SLOTS.includes(key)) return this.attachIcon(key, nodes);
        if (!nodes.length) return;
        this.control.append(...nodes);
    }

    show() {
        this.open = true;
    }

    hide() {
        this.open = false;
    }

    handleSummaryClick(event) {
        event.preventDefault();
        if (this.disabled) return;
        this.open = !this.open;
        this.state.summary.focus();
    }

    updateSummaryText() {
        if (!this.state.built || this.state.slottedSummary) return;
        this.state.summaryText ||= this.host.ownerDocument.createTextNode('');
        this.state.summaryText.data = this.summary ?? '';
        if (this.state.summaryText.isConnected) return;
        this.state.summary.prepend(this.state.summaryText);
    }

    announceToggle() {
        if (!this.state.built) return;
        const [action, after] = this.open
            ? ['ltc-show', 'ltc-after-show']
            : ['ltc-hide', 'ltc-after-hide'];
        this.emit(action);
        this.emitAfterAnimations(after);
    }

    async emitAfterAnimations(type) {
        await this.animationsFinished();
        this.emit(type);
    }

    async animationsFinished() {
        const animations = this.control.getAnimations({ subtree: true });
        await Promise.allSettled(animations.map(animation => animation.finished));
    }

    updateDisabled() {
        const value = String(this.disabled);
        this.host.setAttribute('aria-disabled', value);
        this.state.summary?.setAttribute('aria-disabled', value);
    }

    adopt() {
        const control = this.host.querySelector(':scope > details');
        const summary = control?.querySelector(':scope > summary');
        if (!control || !summary) return false;
        this.adoptControl(control);
        this.state.summary = summary;
        this.adoptBodySlot(control);
        this.state.expandIcons = this.adoptExpandIcons(summary);
        return true;
    }

    hasSlottedSummary() {
        const icons = this.state.expandIcons ?? [];
        return [...this.state.summary.childNodes]
            .some(node => !icons.includes(node));
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.bindControl();
        this.state.slottedSummary = this.hasSlottedSummary();
        this.updateSummaryText();
        this.updateDisabled();
        this.attachChevron();
        this.state.summary.addEventListener('click', this.handleSummaryClick.bind(this));
        if (this.control.parentNode !== this.host)
            this.host.append(this.control);
        this.host.toggleAttribute('open', this.open);
    }
}
