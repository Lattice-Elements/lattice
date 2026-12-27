import FixedSizes from './FixedSizes.js';
import UniformSizes from './UniformSizes.js';

const SIZE_MODELS = [
    FixedSizes,
    UniformSizes,
];

export function sizesFor(options, current = null) {
    const Model = SIZE_MODELS.find(model => model.matches(options));
    if (current?.constructor === Model && current.accepts(options)) return current;
    return new Model(options);
}
