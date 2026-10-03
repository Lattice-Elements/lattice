import ComponentPresenter from '../../core/ComponentPresenter.js';
import Chevron from '../../mixins/Chevron.js';
import Loading from '../../mixins/Loading.js';
import StateMarker from '../../mixins/StateMarker.js';
import {
    Disabled,
    MenuItemChecked,
    MenuItemType,
    MenuItemValue,
} from '../../mixins/properties.js';
import styles from './menuItem.css';

const ROLES_BY_TYPE = {
    checkbox: 'menuitemcheckbox',
    radio: 'menuitemradio',
};

export default class MenuItemPresenter extends ComponentPresenter.with(
    Chevron,
    Disabled,
    Loading,
    MenuItemChecked,
    MenuItemType,
    MenuItemValue,
    StateMarker,
) {
    static styles = styles;

    constructor(root) {
        super(root);
        this.watch(['loading', 'disabled'], () => {
            this.root.setAttribute(
                'aria-disabled',
                String(this.loading || this.disabled),
            );
        });

        this.watch('type', () => {
            const role = ROLES_BY_TYPE[this.type] || 'menuitem';
            this.root.setAttribute('role', role);
        });

        this.watch(['checked', 'type'], () => {
            if (Object.hasOwn(ROLES_BY_TYPE, this.type))
                this.root.setAttribute('aria-checked', String(this.checked));
            else
                this.root.removeAttribute('aria-checked');
        });

        root.addEventListener('click', () => {
            if (this.type === 'checkbox')
                this.checked = !this.checked;
            this.emit('ltc-select', { item: root });
        });
    }

    get slots() {
        return {
            prefix: null,
            body: () => this.createBodySlot('span'),
            suffix: null,
            submenu: null,
        };
    }

    get managedChildNodes() {
        return [this.body, this.state.spinner, this.state.marker];
    }

    build() {
        if (this.state.built) return;
        this.root.setAttribute('tabindex', '-1');
        super.build();
    }
}
