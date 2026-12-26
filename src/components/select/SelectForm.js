const VALUE_MISSING_MESSAGE = 'Please select an item in the list.';

export default class SelectForm {
    #customMessage = '';

    constructor(select, internals) {
        this.select = select;
        this.internals = internals;
    }

    get form() {
        return this.internals.form;
    }

    get validity() {
        return this.internals.validity;
    }

    get validationMessage() {
        return this.internals.validationMessage;
    }

    get willValidate() {
        return this.internals.willValidate;
    }

    get labels() {
        const { host } = this.select;
        if (host.id) return [...this.internals.labels];
        const label = host.closest('label');
        return label?.control === host ? [label] : [];
    }

    get submittedValue() {
        const { values } = this.select.state;
        if (!values.length) return null;
        if (!this.select.multiple) return values[0];
        const data = new FormData();
        for (const value of values) data.append(this.select.name ?? '', value);
        return data;
    }

    update() {
        this.internals.setFormValue(this.submittedValue);
        this.updateValidity();
    }

    checkValidity() {
        return this.internals.checkValidity();
    }

    reportValidity() {
        return this.internals.reportValidity();
    }

    setCustomValidity(message) {
        this.#customMessage = message ?? '';
        this.updateValidity();
    }

    updateValidity() {
        if (!this.select.built) return;
        if (this.#customMessage)
            return this.setValidity({ customError: true }, this.#customMessage);
        if (this.select.required && !this.select.state.values.length)
            return this.setValidity({ valueMissing: true }, VALUE_MISSING_MESSAGE);
        this.internals.setValidity({});
    }

    setValidity(flags, message) {
        this.internals.setValidity(flags, message, this.select.trigger);
    }
}
