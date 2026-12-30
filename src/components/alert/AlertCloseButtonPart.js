import CloseButtonPart from '../../parts/CloseButtonPart.js';

export default class AlertCloseButtonPart extends CloseButtonPart {
    static bind(presenter, button) {
        super.bind(presenter, button);
        button.addEventListener('click', () => presenter.hide());
    }
}
