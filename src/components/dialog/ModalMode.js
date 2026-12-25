import { lockScrolling, unlockScrolling } from '../../core/scrollLock.js';

export default class ModalMode {
    constructor(presenter) {
        this.dialog = presenter.dialog;
    }

    open() {
        this.dialog.showModal();
        lockScrolling(this.dialog);
    }

    closed() {
        unlockScrolling(this.dialog);
    }
}
