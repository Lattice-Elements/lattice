const FormValidity = {
    id: 'FormValidity',
    getters: ['form', 'validity', 'validationMessage', 'willValidate'],
    methods: ['checkValidity', 'reportValidity', 'setCustomValidity'],

    get validityTarget() {
        return this.control;
    },

    get form() {
        return this.validityTarget.form;
    },

    get validity() {
        return this.validityTarget.validity;
    },

    get validationMessage() {
        return this.validityTarget.validationMessage;
    },

    get willValidate() {
        return this.validityTarget.willValidate;
    },

    checkValidity() {
        return this.validityTarget.checkValidity();
    },

    reportValidity() {
        return this.validityTarget.reportValidity();
    },

    setCustomValidity(message) {
        this.validityTarget.setCustomValidity(message);
    },
};

export default FormValidity;
