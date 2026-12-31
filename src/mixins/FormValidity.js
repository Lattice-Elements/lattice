const FormValidity = {
    id: 'FormValidity',
    getters: ['validity', 'validationMessage', 'willValidate'],
    methods: ['checkValidity', 'reportValidity', 'setCustomValidity'],

    get validity() {
        return this.formAssociate.validity;
    },

    get validationMessage() {
        return this.formAssociate.validationMessage;
    },

    get willValidate() {
        return this.formAssociate.willValidate;
    },

    checkValidity() {
        return this.formAssociate.checkValidity();
    },

    reportValidity() {
        return this.formAssociate.reportValidity();
    },

    setCustomValidity(message) {
        this.formAssociate.setCustomValidity(message);
    },
};

export default FormValidity;
