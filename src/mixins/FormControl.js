import FormValidity from './FormValidity.js';

const FormControl = Object.defineProperties({}, {
    ...Object.getOwnPropertyDescriptors(FormValidity),
    id: { value: 'FormControl', enumerable: true, configurable: true },
    getters: {
        value: ['control', ...FormValidity.getters],
        enumerable: true,
        configurable: true,
    },
});

export default FormControl;
