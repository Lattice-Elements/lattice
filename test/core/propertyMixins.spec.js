import ComponentPresenter from '../../src/core/ComponentPresenter.js';
import Attribute from '../../src/mixins/factories/Attribute.js';
import ControlAttribute from '../../src/mixins/factories/ControlAttribute.js';
import ControlProperty from '../../src/mixins/factories/ControlProperty.js';
import Type from '../../src/mixins/Type.js';
import ControlValue from '../../src/mixins/ControlValue.js';
import {
    attributePresence,
    booleanValue,
    fallback,
    replaceNullish,
} from '../../src/core/propertyValues.js';

function createPresenter(...mixins) {
    const root = document.createElement('div');
    const Presenter = ComponentPresenter.with(...mixins);
    return { root, presenter: new Presenter(root) };
}

describe('property mixins', () => {
    it('defines an accessor named for each property', () => {
        const mixins = [
            Attribute('size'),
            ControlAttribute('name'),
            ControlProperty('value'),
        ];

        for (const mixin of mixins) {
            const key = mixin.props[0];
            const descriptor = Object.getOwnPropertyDescriptor(mixin, key);
            expect(typeof descriptor.get).toBe('function');
            expect(typeof descriptor.set).toBe('function');
            expect(Object.hasOwn(mixin, 'get')).toBeFalse();
            expect(Object.hasOwn(mixin, 'set')).toBeFalse();
        }
    });

    it('uses root attributes as the source of truth', () => {
        const { root, presenter } = createPresenter(
            Attribute('size', fallback('medium')),
            Attribute('disabled', attributePresence)
        );
        const changed = jasmine.createSpy('changed');
        presenter.watch(['size', 'disabled'], changed);

        expect(presenter.size).toBe('medium');
        expect(root.hasAttribute('size')).toBeFalse();
        expect(presenter.disabled).toBeFalse();
        presenter.size = 'large';
        presenter.disabled = '';

        expect(root.getAttribute('size')).toBe('large');
        expect(presenter.disabled).toBeTrue();
        root.setAttribute('size', 'small');
        expect(presenter.size).toBe('small');
        expect(presenter.state.size).toBeUndefined();
        expect(presenter.state.disabled).toBeUndefined();
        expect(changed).toHaveBeenCalledTimes(2);
    });

    it('uses control attributes directly and removes null values', () => {
        const { presenter } = createPresenter(
            ControlAttribute('name'),
            ControlAttribute('required', attributePresence)
        );
        presenter.control = document.createElement('input');
        presenter.name = 'account';
        presenter.required = '';

        expect(presenter.control.getAttribute('name')).toBe('account');
        expect(presenter.required).toBeTrue();
        presenter.name = null;
        presenter.required = false;
        expect(presenter.control.hasAttribute('name')).toBeFalse();
        expect(presenter.control.hasAttribute('required')).toBeFalse();
        presenter.control.setAttribute('name', 'native');
        expect(presenter.name).toBe('native');
        expect(presenter.state.name).toBeUndefined();
    });

    it('uses native control properties as the source of truth', () => {
        const { presenter } = createPresenter(
            ControlProperty('type', replaceNullish('text')),
            ControlProperty('disabled', booleanValue)
        );
        presenter.control = document.createElement('input');
        presenter.control.type = 'email';

        expect(presenter.type).toBe('email');
        presenter.type = 'number';
        presenter.disabled = '';
        expect(presenter.control.type).toBe('number');
        expect(presenter.control.disabled).toBeTrue();
        presenter.control.type = 'text';
        presenter.control.disabled = false;
        expect(presenter.type).toBe('text');
        expect(presenter.disabled).toBeFalse();
        presenter.type = null;
        expect(presenter.type).toBe('text');
        expect(presenter.state.type).toBeUndefined();
    });

    it('preserves native type and value content-attribute behavior', () => {
        const { presenter } = createPresenter(Type, ControlValue);
        presenter.control = document.createElement('input');
        presenter.control.setAttribute('value', 'initial');
        presenter.value = 'live';

        presenter.attributeChanged('type', 'email');
        presenter.attributeChanged('value', 'next');

        expect(presenter.type).toBe('email');
        expect(presenter.control.defaultValue).toBe('next');
        expect(presenter.value).toBe('live');

        presenter.attributeChanged('type', null);
        presenter.attributeChanged('value', null);

        expect(presenter.type).toBe('text');
        expect(presenter.control.hasAttribute('type')).toBeFalse();
        expect(presenter.control.defaultValue).toBe('');
        expect(presenter.value).toBe('live');
    });

    it('composes multiple boolean control properties', () => {
        const { presenter } = createPresenter(
            ControlProperty('checked', booleanValue),
            ControlProperty('defaultChecked', booleanValue),
            ControlProperty('indeterminate', booleanValue)
        );
        presenter.control = document.createElement('input');
        presenter.control.type = 'checkbox';

        presenter.defaultChecked = true;
        expect(presenter.checked).toBeTrue();
        expect(presenter.control.defaultChecked).toBeTrue();
        presenter.checked = false;
        presenter.indeterminate = '';
        expect(presenter.checked).toBeFalse();
        expect(presenter.control.defaultChecked).toBeTrue();
        expect(presenter.indeterminate).toBeTrue();
    });
});
