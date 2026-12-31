import Part from '../../core/Part.js';

const PASSWORD_ICON_SLOTS = ['show-password-icon', 'hide-password-icon'];

function defaultIcon(presenter, key) {
    const icon = presenter.host.ownerDocument.createElement('span');
    icon.className = 'ltc-input-password-icon';
    icon.dataset.slot = key;
    return icon;
}

function iconsFor(presenter, key) {
    const icons = presenter.slottedIcon(key);
    return icons.length ? icons : [defaultIcon(presenter, key)];
}

function syncPressed(presenter, toggle) {
    toggle.setAttribute('aria-pressed', String(presenter.passwordVisible));
}

export default class PasswordTogglePart extends Part {
    static key = 'passwordToggle';
    static selector = ':scope > .ltc-input-password-toggle';

    static container(presenter) {
        return presenter.box;
    }

    static create(presenter) {
        const toggle = presenter.host.ownerDocument.createElement('button');
        toggle.type = 'button';
        toggle.className = 'ltc-input-password-toggle';
        for (const key of PASSWORD_ICON_SLOTS) toggle.append(...iconsFor(presenter, key));
        return toggle;
    }

    static bind(presenter, toggle) {
        presenter.localize(toggle, 'showPassword');
        toggle.addEventListener('click', () => presenter.togglePasswordVisible());
        const sync = () => syncPressed(presenter, toggle);
        presenter.watch('passwordVisible', sync);
        sync();
    }

    static attach(presenter, toggle) {
        const before = presenter.state.clear ?? presenter.control;
        before.after(toggle);
    }
}
