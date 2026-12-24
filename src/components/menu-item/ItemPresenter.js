import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Disabled, Value } from '../../mixins/properties.js';
import itemStyles from './item.css';

function textOutsideSlots(host, managedNodes) {
    let text = '';
    for (const node of host.childNodes) {
        if (node.dataset?.slot || managedNodes.includes(node)) continue;
        text += node.textContent;
    }
    return text.trim();
}

export default class ItemPresenter extends ComponentPresenter.with(
    Disabled,
    Value,
) {
    static styles = itemStyles;

    static get methods() {
        return ['getTextLabel'];
    }

    constructor(host) {
        super(host);
        this.watch(this.inactiveKeys, () => this.updateAriaDisabled());
        host.addEventListener('click', event => this.handleClick(event));
    }

    get inactiveKeys() {
        return ['disabled'];
    }

    get inactive() {
        return this.disabled;
    }

    get slots() {
        return {
            prefix: null,
            body: () => this.createBodySlot('span'),
            suffix: null,
        };
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.updateRole();
        this.updateAriaDisabled();
    }

    getTextLabel() {
        if (this.body) return this.body.textContent.trim();
        return textOutsideSlots(this.host, this.managedChildNodes);
    }

    handleClick() {
        this.select();
    }

    select() {
        if (this.inactive) return;
        this.emit('ltc-select', { item: this.host });
    }

    updateRole() {
        this.host.setAttribute('role', this.role);
    }

    updateAriaDisabled() {
        this.host.setAttribute('aria-disabled', String(this.inactive));
    }
}
