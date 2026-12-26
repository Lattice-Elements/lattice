import ModalMode from '../dialog/ModalMode.js';
import ModalPresenter from '../dialog/ModalPresenter.js';
import { Contained, DrawerPlacement } from '../../mixins/properties.js';
import ContainedMode from './ContainedMode.js';
import styles from './drawer.css';

export default class DrawerPresenter extends ModalPresenter.with(
    Contained,
    DrawerPlacement,
) {
    static marker = 'ltc-drawer';
    static styles = styles;

    get Mode() {
        return this.contained ? ContainedMode : ModalMode;
    }

    get closerSelector() {
        return '[data-drawer="close"]';
    }
}
