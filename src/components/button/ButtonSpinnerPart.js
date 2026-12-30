import SpinnerPart from '../../parts/SpinnerPart.js';

export default class ButtonSpinnerPart extends SpinnerPart {
    static container(presenter) {
        return presenter.control;
    }
}
