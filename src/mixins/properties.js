import ControlDisabled from './ControlDisabled.js';
import Attribute from './factories/Attribute.js';
import ControlAttribute from './factories/ControlAttribute.js';
import ControlProperty from './factories/ControlProperty.js';
import StateProperty from './factories/StateProperty.js';
import {
    attributePresence,
    booleanValue,
    enumeratedBoolean,
    fallback, identity, numberValue, optionalNumber, percentValue,
    replaceNullish,
    wordList,
} from '../core/propertyValues.js';

export const Activation = Attribute('activation', fallback('auto'));
export const Active = Attribute('active', attributePresence);
export const AriaControls = ControlAttribute('ariaControls', identity, 'aria-controls');
export const AriaDescribedBy = ControlAttribute(
    'ariaDescribedBy',
    identity,
    'aria-describedby'
);
export const AriaExpanded = ControlAttribute('ariaExpanded', identity, 'aria-expanded');
export const AriaHasPopup = ControlAttribute('ariaHasPopup', identity, 'aria-haspopup');
export const AriaLabel = ControlAttribute('ariaLabel', identity, 'aria-label');
export const ArrowPadding = Attribute('arrowPadding', numberValue(10), 'arrow-padding');
export const ArrowPlacement = Attribute(
    'arrowPlacement',
    fallback('anchor'),
    'arrow-placement'
);
export const Autocapitalize = ControlAttribute('autocapitalize');
export const Autocomplete = ControlAttribute('autocomplete');
export const Autocorrect = ControlAttribute('autocorrect');
export const Autofocus = ControlAttribute('autofocus', attributePresence);
export const AutoSize = Attribute('autoSize', identity, 'auto-size');
export const AutoSizePadding = Attribute(
    'autoSizePadding',
    numberValue(0),
    'auto-size-padding'
);
export const Boundary = Attribute('boundary', fallback('viewport'));
export const Checked = ControlProperty('checked', booleanValue);
export const ButtonType = ControlProperty('type', replaceNullish('button'));
export { ControlDisabled };
export const Color = Attribute('color', fallback('default'));
export const Columns = StateProperty('columns', fallback([]));
export const Content = Attribute('content');
export const Contained = Attribute('contained', attributePresence);
export const Current = Attribute('current', attributePresence);
export const Countdown = Attribute('countdown');
export const Disabled = Attribute('disabled', attributePresence);
export const DrawerPlacement = Attribute('placement', fallback('end'));
export const DropdownSync = Attribute('sync', fallback('min-width'));
export const Download = ControlAttribute('download');
export const Distance = Attribute('distance', numberValue(0));
export const Duration = Attribute('duration', numberValue(Infinity));
export const DefaultChecked = ControlProperty('defaultChecked', booleanValue);
export const DefaultValue = ControlProperty('defaultValue');
export const Effect = Attribute('effect', fallback('none'));
export const Enterkeyhint = ControlAttribute('enterkeyhint');
export const Expanded = Attribute('expanded', attributePresence);
export const Flip = Attribute('flip', attributePresence);
export const FlipFallbackPlacements = Attribute(
    'flipFallbackPlacements',
    wordList,
    'flip-fallback-placements'
);
export const FlipFallbackStrategy = Attribute(
    'flipFallbackStrategy',
    fallback('best-fit'),
    'flip-fallback-strategy'
);
export const FlipPadding = Attribute('flipPadding', numberValue(0), 'flip-padding');
export const FormAction = ControlAttribute('formAction', identity, 'formaction');
export const FormEnctype = ControlAttribute('formEnctype', identity, 'formenctype');
export const FormMethod = ControlAttribute('formMethod', identity, 'formmethod');
export const FormNoValidate = ControlAttribute(
    'formNoValidate',
    attributePresence,
    'formnovalidate'
);
export const FormTarget = ControlAttribute('formTarget', identity, 'formtarget');
export const Href = Attribute('href');
export const HoverBridge = Attribute('hoverBridge', attributePresence, 'hover-bridge');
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
export const LinkTarget = ControlAttribute('target');
export const LightDismiss = Attribute('lightDismiss', attributePresence, 'light-dismiss');
export const Library = Attribute('library', fallback('default'));
export const Max = ControlAttribute('max');
export const Maxlength = ControlAttribute('maxlength', optionalNumber(null));
export const MenuItemType = Attribute('type');
export const MenuItemChecked = Attribute('checked', attributePresence);
export const MaxOptionsVisible = Attribute(
    'maxOptionsVisible',
    numberValue(3),
    'max-options-visible'
);
export const Min = ControlAttribute('min');
export const Minlength = ControlAttribute('minlength', optionalNumber(null));
export const Multiple = Attribute('multiple', attributePresence);
export const Name = ControlAttribute('name');
export const NoHeader = Attribute('noHeader', attributePresence, 'no-header');
export const NoSpinButtons = Attribute(
    'noSpinButtons',
    attributePresence,
    'no-spin-buttons'
);
export const Open = ControlProperty('open', booleanValue);
export const Pattern = ControlAttribute('pattern');
export const Pill = Attribute('pill', attributePresence);
export const Pulse = Attribute('pulse', attributePresence);
export const Placeholder = ControlAttribute('placeholder');
export const Placement = Attribute('placement', fallback('bottom-start'));
export const PopupAnchor = StateProperty('anchor');
export const PopupPlacement = Attribute('placement', fallback('top'));
export const ProgressColor = Attribute('color', fallback('primary'));
export const ProgressValue = Attribute('value', percentValue(0));
export const ProgressVariant = Attribute('variant', fallback('bar'));
export const Readonly = ControlAttribute('readonly', attributePresence);
export const RangeDefaultValue = ControlProperty('defaultValue', numberValue(0));
export const RangeMax = ControlAttribute('max', optionalNumber(100));
export const RangeMin = ControlAttribute('min', optionalNumber(0));
export const RangeStep = ControlAttribute('step', optionalNumber(1));
export const RangeTooltip = Attribute('tooltip', fallback('top'));
export const ReflectedForm = Attribute('form');
export const ReflectedIndeterminate = Attribute('indeterminate', attributePresence);
export const ReflectedName = Attribute('name');
export const ReflectedOpen = Attribute('open', attributePresence);
export const ReflectedRequired = Attribute('required', attributePresence);
export const Rel = ControlAttribute('rel');
export const RenderDisplay = StateProperty('renderDisplay');
export const Required = ControlAttribute('required', attributePresence);
export const Resize = Attribute('resize', fallback('vertical'));
export const Rows = ControlProperty('rows', replaceNullish(4));
export const SelectPlaceholder = Attribute('placeholder');
export const SelectAdded = Attribute('selectAdded', attributePresence, 'select-added');
export const SelectDisplay = Attribute('display', fallback('default'));
export const Selected = Attribute('selected', attributePresence);
export const SelectionMode = Attribute(
    'selectionMode',
    fallback('single'),
    'selection-mode'
);
export const Shift = Attribute('shift', attributePresence);
export const ShiftPadding = Attribute('shiftPadding', numberValue(0), 'shift-padding');
export const Size = Attribute('size', fallback('medium'));
export const Skidding = Attribute('skidding', numberValue(0));
export const Spellcheck = ControlAttribute('spellcheck', enumeratedBoolean);
export const StayOpenOnSelect = Attribute(
    'stayOpenOnSelect',
    attributePresence,
    'stay-open-on-select'
);
export const SnapThreshold = Attribute(
    'snapThreshold',
    numberValue(12),
    'snap-threshold'
);
export const Sort = StateProperty('sort', fallback([]));
export const Src = Attribute('src');
export const SplitPanelPosition = Attribute('position', percentValue(50));
export const SplitPanelPrimary = Attribute('primary');
export const Step = ControlAttribute('step');
export const Summary = Attribute('summary');
export const Sync = Attribute('sync');
export const TabsPlacement = Attribute('placement', fallback('top'));
export const TagColor = Attribute('color', fallback('neutral'));
export const Tags = Attribute('tags', attributePresence);
export const TagVariant = Attribute('variant', fallback('filled-outline'));
export const TooltipDistance = Attribute('distance', numberValue(8));
export const TooltipFormatter = StateProperty('tooltipFormatter', fallback(String));
export const TooltipTrigger = Attribute('trigger', fallback('hover focus'));
export const Transition = Attribute('transition');
export const Value = Attribute('value');
export const ValueAsDate = ControlProperty('valueAsDate');
export const ValueAsNumber = ControlProperty('valueAsNumber');
export const Variant = Attribute('variant');
export const Vertical = Attribute('vertical', attributePresence);
