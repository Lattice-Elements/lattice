import ButtonPresenter from './ButtonPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeIcon from '../icon/LatticeIcon.js';

/*
 * @name Button
 * @tag ltc-button
 * @description Buttons represent actions that are available to the user. Give one an
 * `href` to render a link styled as a button.
 * @usage A button that has an `href` when it builds wraps a native link instead of a
 * native button, and ignores the properties that only apply to buttons in forms. Set
 * `href` before the button connects; later changes update the link's address but do
 * not switch between a link and a button.
 * @accessibility Wraps a native button so keyboard activation (Enter and Space), focus,
 * and form submission work natively. Loading buttons set `aria-busy="true"` on the host
 * while keeping the button text in the accessibility tree. Always set `aria-label` (or
 * include `ltc-visually-hidden` text) on icon-only buttons. While disabled or loading,
 * a link button removes its link's address, keeps its link role, marks it
 * `aria-disabled`, and ignores clicks.
 *
 * @default-slot body - The button's label.
 * @slot prefix - Content shown before the label, such as an icon.
 * @slot suffix - Content shown after the label, such as an icon.
 *
 * @prop {string} text - The button's label text. Set it to change the label after the
 * button is built; setting `textContent` would remove the elements the button generates.
 * @prop {string|null} [variant=solid] - The button's style variant.
 * @values variant: solid, outline, text, icon
 * @prop {string} [size=medium] - The button's size.
 * @values size: small, medium, large
 * @prop {string} [color=default] - The button's color.
 * @values color: default, neutral, primary, success, warning, danger
 * @prop {boolean} [pill=false] - Draws the button with fully rounded ends.
 * @prop {boolean} [caret=false] - Draws the button with a caret.
 * @prop {boolean} [disabled=false] - Disables the button.
 * @prop {boolean} [loading=false] - Draws the button in a loading state.
 * @prop {boolean} [autofocus=false] - Focuses the button when the page loads or its
 * dialog opens.
 * @prop {string} [type=button] - The type of the underlying native button.
 * @values type: button, submit, reset
 * @prop {string|null} name - The name submitted with the form when this button submits
 * it.
 * @prop {string} value - The value submitted with the button's name.
 * @prop {string|null} href - Renders the button as a link to this address.
 * @prop {string|null} target - Where a link button opens its address.
 * @values target: _blank, _parent, _self, _top
 * @prop {string|null} rel - The relationship of a link button's address to the page,
 * such as `noopener`.
 * @prop {string|null} download - Downloads a link button's address instead of opening
 * it, saving it under this file name when it is not empty.
 * @prop {string|null} formAction - Overrides the form's `action` when this button
 * submits it.
 * @prop {string|null} formEnctype - Overrides the form's `enctype` when this button
 * submits it.
 * @values formEnctype: application/x-www-form-urlencoded, multipart/form-data,
 * text/plain
 * @prop {string|null} formMethod - Overrides the form's `method` when this button
 * submits it.
 * @values formMethod: get, post, dialog
 * @prop {boolean} [formNoValidate=false] - Skips the form's validation when this button
 * submits it.
 * @prop {string|null} formTarget - Overrides the form's `target` when this button
 * submits it.
 * @prop {string|null} ariaLabel - Names the native button. Give icon buttons one.
 * @prop {string|null} ariaControls - The ids of elements controlled by the native button.
 * @prop {string|null} ariaDescribedBy - The ids of elements that describe the native
 * button.
 * @prop {string|null} ariaExpanded - Whether the element the native button controls is
 * expanded. Dropdowns set it on their trigger.
 * @prop {string|null} ariaHasPopup - The kind of popup the native button opens. Dropdowns
 * set it on their trigger.
 *
 * @prop {HTMLButtonElement|HTMLAnchorElement} control - The native button element, or
 * the native link of a button with `href`, read-only.
 * @prop {HTMLFormElement|null} form - The form the button belongs to. Set it, or the
 * `form` attribute, to a form's id to join a form elsewhere in the document.
 * @prop {ValidityState} validity - The button's validity states, read-only.
 * @prop {string} validationMessage - The message shown when the button is invalid,
 * read-only.
 * @prop {boolean} willValidate - Whether the button takes part in form validation,
 * read-only.
 * @method click(): void - Simulates a click on the button.
 * @method focus(options?: FocusOptions): void - Sets focus on the button.
 * @method blur(): void - Removes focus from the button.
 * @method checkValidity(): boolean - Returns whether the button satisfies its
 * constraints.
 * @method reportValidity(): boolean - Checks validity and shows the browser's message if
 * invalid.
 * @method setCustomValidity(message: string): void - Sets a custom validation message;
 * empty clears it.
 */
class LatticeButton extends LatticeComponent.present(ButtonPresenter) {
    static defaultTagName = 'ltc-button';
    static dependencies = [LatticeIcon];
}

export default LatticeButton;
