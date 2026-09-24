import ButtonPresenter from './ButtonPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Button
 * @tag ltc-button
 * @description Buttons represent actions that are available to the user.
 *
 * @default-slot body - The button's label.
 *
 * @prop {string} [variant=solid] - The button's style variant.
 * @values variant: solid, accent, filled, outline, plain, text
 * @prop {string} [size=medium] - The button's size.
 * @values size: small, medium, large
 * @prop {string} [color=default] - The button's color.
 * @values color: default, neutral, primary, success, warning, danger
 * @prop {boolean} [caret=false] - Draws the button with a caret.
 * @prop {boolean} [disabled=false] - Disables the button.
 * @prop {boolean} [loading=false] - Draws the button in a loading state.
 * @prop {string} [type=button] - The type of the underlying native button.
 * @values type: button, submit, reset
 *
 * @method click() - Simulates a click on the button.
 * @method focus(options) - Sets focus on the button.
 * @method blur() - Removes focus from the button.
 */
export default class LatticeButton extends LatticeComponent.present({
    accessors: [...ButtonPresenter.properties],
    methods: ['focus', 'blur', 'click'],
}) {
    static get observedAttributes() { return ButtonPresenter.properties; }

    constructor() {
        super();
        this.presenter = new ButtonPresenter(this);
    }
}
