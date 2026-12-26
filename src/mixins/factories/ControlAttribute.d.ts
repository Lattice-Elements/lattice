import type { PresenterMixin } from '../../core/ComponentPresenter.js';
import type { PropertyCodec } from '../../core/propertyValues.js';

export default function ControlAttribute(
    key: string,
    values?: PropertyCodec,
    attribute?: string
): PresenterMixin;
