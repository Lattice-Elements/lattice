import PasswordTogglePart from './PasswordTogglePart.js';

const PasswordReveal = {
    id: 'PasswordReveal',
    parts: { passwordToggle: PasswordTogglePart },

    init() {
        this.watch(
            ['passwordToggle', 'type', 'disabled'],
            () => this.updatePasswordToggle()
        );
        this.watch(['passwordVisible', 'type'], () => this.updatePasswordReveal());
    },

    afterBuild() {
        this.updatePasswordToggle();
        this.updatePasswordReveal();
    },

    get offersPasswordToggle() {
        return this.passwordToggle && this.type === 'password' && !this.disabled;
    },

    get revealsPassword() {
        return this.passwordVisible && this.type === 'password';
    },

    get revealedPasswordForm() {
        return this.state.passwordRevealed ? this.control.form : null;
    },

    get concealPasswordOnSubmit() {
        this.state.concealPassword ??= () => { this.passwordVisible = false; };
        return this.state.concealPassword;
    },

    togglePasswordVisible() {
        this.passwordVisible = !this.passwordVisible;
    },

    updatePasswordToggle() {
        this.togglePart('passwordToggle', this.offersPasswordToggle);
    },

    updatePasswordReveal() {
        if (!this.state.built) return;
        this.applyPasswordReveal(this.revealsPassword);
        this.trackRevealedPasswordForm(this.revealedPasswordForm);
    },

    applyPasswordReveal(reveal) {
        if (reveal === Boolean(this.state.passwordRevealed)) return;
        this.control.type = reveal ? 'text' : 'password';
        this.state.passwordRevealed = reveal;
    },

    trackRevealedPasswordForm(form) {
        const tracked = this.state.revealedPasswordForm ?? null;
        if (form === tracked) return;
        tracked?.removeEventListener('submit', this.concealPasswordOnSubmit);
        this.state.revealedPasswordForm = form;
        form?.addEventListener('submit', this.concealPasswordOnSubmit);
    },
};

export default PasswordReveal;
