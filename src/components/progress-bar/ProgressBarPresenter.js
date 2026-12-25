import ComponentPresenter from '../../core/ComponentPresenter.js';
import { writeAttribute } from '../../core/shared.js';
import {
    Label, ProgressColor, ProgressValue, ReflectedIndeterminate,
} from '../../mixins/properties.js';
import styles from './progress-bar.css';

const DEFAULT_LABEL = 'Progress';

export default class ProgressBarPresenter extends ComponentPresenter.with(
    Label,
    ProgressColor,
    ProgressValue,
    ReflectedIndeterminate,
) {
    static styles = styles;

    constructor(host) {
        super(host);
        this.watch(['value', 'indeterminate'], () => this.updateValue());
        this.watch('label', () => this.updateLabel());
    }

    get valueNow() {
        return this.indeterminate ? null : this.value;
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'progressbar');
        this.host.setAttribute('aria-valuemin', '0');
        this.host.setAttribute('aria-valuemax', '100');
        this.updateValue();
        this.updateLabel();
    }

    updateValue() {
        if (!this.state.built) return;
        this.host.style.setProperty('--ltc-progress-bar-fraction', this.value / 100);
        writeAttribute(this.host, 'aria-valuenow', this.valueNow);
    }

    updateLabel() {
        if (!this.state.built) return;
        this.host.setAttribute('aria-label', this.label || DEFAULT_LABEL);
    }
};
