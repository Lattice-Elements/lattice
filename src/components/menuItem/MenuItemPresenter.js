import ComponentPresenter from '../../core/ComponentPresenter.js';
import Checked from '../../mixins/Checked.js';
import Chevron from '../../mixins/Chevron.js';
import Disabled from '../../mixins/Disabled.js';
import Loading from '../../mixins/Loading.js';
import StateMarker from '../../mixins/StateMarker.js';
import Type from '../../mixins/Type.js';
import Value from '../../mixins/Value.js';

const ROLES_BY_TYPE = {
    checkbox: 'menuitemcheckbox',
    radio: 'menuitemradio',
};

export default class MenuItemPresenter extends ComponentPresenter.with(
    Checked,
    Chevron,
    Disabled,
    Loading,
    StateMarker,
    Type,
    Value,
) {
    constructor(root) {
        super(root);
        this.watch(['loading', 'disabled'], () => {
            this.root.toggleAttribute('disabled', this.state.disabled);
            this.root.setAttribute(
                'aria-disabled',
                String(this.state.loading || this.state.disabled),
            );
        });
        this.watch('type', () => {
            const role = ROLES_BY_TYPE[this.state.type] || 'menuitem';
            this.root.setAttribute('role', role);
        })
    }

    get slotKeys() {
        return ['prefix', 'content', 'suffix', 'submenu'];
    }

    getSlotKey(node) {
        if (node.nodeType !== Node.ELEMENT_NODE) return 'content';
        if (node.hasAttribute('data-ltc-prefix')) return 'prefix';
        if (node.hasAttribute('data-ltc-suffix')) return 'suffix';
        if (node.hasAttribute('data-ltc-submenu')) return 'submenu';
        return 'content';
    }

    build() {
        if (this.state.built) return;
        this.root.setAttribute('tabindex', '-1');
        this.content = this.root.ownerDocument.createElement('span');
        this.content.setAttribute('data-ltc-content', '');
        const slots = Map.groupBy(this.root.childNodes, node => this.getSlotKey(node));
        for (const key of this.slotKeys) {
            if (!slots.has(key)) continue;
            if (key === 'content') {
                this.content.append(...slots.get(key));
                this.root.append(this.content);
            } else {
                this.root.append(...slots.get(key));
            }
        }
    }
}
