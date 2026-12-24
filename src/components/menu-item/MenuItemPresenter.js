import ComponentPresenter from '../../core/ComponentPresenter.js';
import { writeAttribute } from '../../core/shared.js';
import Chevron from '../../mixins/Chevron.js';
import Loading from '../../mixins/Loading.js';
import StateMarker from '../../mixins/StateMarker.js';
import {
    Disabled,
    MenuItemChecked,
    MenuItemType,
    Value,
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
    Value,
    StateMarker,
) {
    static styles = styles;

    constructor(host) {
        super(host);
        this.watch(['loading', 'disabled'], () => {
            this.host.setAttribute(
                'aria-disabled',
                String(this.loading || this.disabled),
            );
        });

        this.watch('type', () => {
            const role = ROLES_BY_TYPE[this.type] || 'menuitem';
            this.host.setAttribute('role', role);
        });

        this.watch(['checked', 'type'], () => {
            writeAttribute(this.host, 'aria-checked', this.ariaChecked);
        });

        host.addEventListener('click', () => {
            if (this.type === 'checkbox')
                this.checked = !this.checked;
            this.emit('ltc-select', { item: host });
        });
    }

    get ariaChecked() {
        if (!Object.hasOwn(ROLES_BY_TYPE, this.type)) return null;
        return String(this.checked);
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
        this.host.setAttribute('tabindex', '-1');
        super.build();
    }
}
