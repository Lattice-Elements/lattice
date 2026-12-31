import ControlAttribute from './factories/ControlAttribute.js';
import FormAssociate from './FormAssociate.js';

const FormAttribute = ControlAttribute('form');
const { set: writeForm } = Object.getOwnPropertyDescriptor(FormAttribute, 'form');
const { get: readForm } = Object.getOwnPropertyDescriptor(FormAssociate, 'form');

const FormControl = Object.defineProperties({}, {
    ...Object.getOwnPropertyDescriptors(FormAssociate),
    id: { value: 'FormControl', enumerable: true, configurable: true },
    props: { value: FormAttribute.props, enumerable: true, configurable: true },
    attributes: { value: FormAttribute.attributes, enumerable: true, configurable: true },
    getters: { value: ['control'], enumerable: true, configurable: true },
    form: { get: readForm, set: writeForm, enumerable: true, configurable: true },
});

export default FormControl;
