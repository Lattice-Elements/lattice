import type { PresenterMixin } from '../../core/ComponentPresenter.js';
import type { PropertyCodec } from '../../core/propertyValues.js';

export default function StateProperty(
    key: string,
    values?: PropertyCodec
): PresenterMixin;
