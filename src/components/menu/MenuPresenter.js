import ComponentPresenter from '../../core/ComponentPresenter.js';
import styles from './menu.css';

const KEY_ACTIONS = {
    'Enter': menu => menu.activateCurrentItem(),
    ' ': menu => menu.activateCurrentItem(),
    'ArrowDown': menu => menu.focusItemAt(menu.currentIndex + 1),
    'ArrowUp': menu => menu.focusItemAt(menu.currentIndex - 1),
    'Home': menu => menu.focusItemAt(0),
    'End': menu => menu.focusItemAt(-1),
};

function isMenuItem(element) {
    return Boolean(customElements.get(element.localName)?.isMenuItem);
}

export default class MenuPresenter extends ComponentPresenter {
    static styles = styles;

    constructor(host) {
        super(host);
        host.addEventListener('keydown', event => this.handleKeyDown(event));
        host.addEventListener('focusin', event => this.handleFocusIn(event));
    }

    get items() {
        return [...this.host.children].filter(isMenuItem);
    }

    get currentItem() {
        return this.items.find(item => item.getAttribute('tabindex') === '0') ?? null;
    }

    get currentIndex() {
        return Math.max(0, this.items.indexOf(this.currentItem));
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'menu');
        this.setCurrentItem(this.items[0]);
    }

    setCurrentItem(current) {
        if (!current) return;
        for (const item of this.items)
            item.setAttribute('tabindex', item === current ? '0' : '-1');
    }

    focusItemAt(index) {
        const items = this.items;
        if (!items.length) return;
        const item = items.at(index % items.length);
        this.setCurrentItem(item);
        item.focus();
    }

    activateCurrentItem() {
        this.currentItem?.click();
    }

    handleKeyDown(event) {
        if (!Object.hasOwn(KEY_ACTIONS, event.key)) return;
        if (!this.items.includes(event.target)) return;
        event.preventDefault();
        KEY_ACTIONS[event.key](this);
    }

    handleFocusIn(event) {
        if (!this.items.includes(event.target)) return;
        this.setCurrentItem(event.target);
    }
}
