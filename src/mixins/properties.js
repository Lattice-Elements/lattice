import Attribute from './factories/Attribute.js';
import ControlAttribute from './factories/ControlAttribute.js';
import ControlProperty from './factories/ControlProperty.js';
import {
    attributePresence,
    booleanValue,
    fallback, numberValue,
    replaceNullish,
} from '../core/propertyValues.js';

export const Active = Attribute('active', attributePresence);
export const ArrowPlacement = Attribute('ArrowPlacement', fallback('anchor'));
export const Autocapitalize = ControlAttribute('autocapitalize');
export const Autocomplete = ControlAttribute('autocomplete');
export const Autocorrect = ControlAttribute('autocorrect');
export const Autofocus = ControlAttribute('autofocus', attributePresence);
export const Checked = ControlProperty('checked', booleanValue);
export const ButtonType = ControlProperty('type', replaceNullish('button'));
export const ControlDisabled = ControlProperty('disabled', booleanValue);
export const Color = Attribute('color', fallback('default'));
export const Countdown = Attribute('countdown');
export const Disabled = Attribute('disabled', attributePresence);
export const Distance = Attribute('distance', numberValue(0));
export const Duration = Attribute('duration', numberValue(Infinity));
export const DefaultChecked = ControlProperty('defaultChecked', booleanValue);
export const Enterkeyhint = ControlAttribute('enterkeyhint');
export const Expanded = Attribute('expanded', attributePresence);
export const Hoist = Attribute('hoist', attributePresence);
export const Indeterminate = ControlProperty('indeterminate', booleanValue);
export const Inputmode = ControlAttribute('inputmode');
export const InputVariant = Attribute('variant', fallback('standard'));
export const LabelPosition = Attribute(
    'labelPosition',
    fallback('top'),
    'label-position'
);
export const IconName = Attribute('name');
export const Label = Attribute('label');
export const Library = Attribute('library', fallback('default'));
export const Max = ControlAttribute('max');
export const Maxlength = ControlAttribute('maxlength');
export const MenuItemType = Attribute('type');
export const MenuItemChecked = Attribute('checked', attributePresence);
export const Min = ControlAttribute('min');
export const Minlength = ControlAttribute('minlength');
export const Name = ControlAttribute('name');
export const Open = ControlProperty('open', booleanValue);
export const Pattern = ControlAttribute('pattern');
export const Pill = Attribute('pill');
export const Placeholder = ControlAttribute('placeholder');
export const Placement = Attribute('placement', fallback('bottom-start'));
export const Readonly = ControlAttribute('readonly', attributePresence);
export const Required = ControlAttribute('required', attributePresence);
export const Selected = Attribute('selected', attributePresence);
export const SelectionMode = Attribute(
    'selectionMode',
    fallback('single'),
    'selection-mode'
);
export const Size = Attribute('size', fallback('medium'));
export const Skidding = Attribute('skidding', numberValue(0));
export const Step = ControlAttribute('step');
export const Sync = Attribute('sync');
export const Transition = Attribute('transition');
export const Value = Attribute('value');
export const Variant = Attribute('variant');
export const Vertical = Attribute('vertical', attributePresence);
