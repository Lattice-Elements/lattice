const FormAssociate = {
    id: 'FormAssociate',
    getters: ['form'],

    get formAssociate() {
        return this.control;
    },

    get form() {
        return this.formAssociate.form;
    },
};

export default FormAssociate;
