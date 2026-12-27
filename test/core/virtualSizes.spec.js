import FixedSizes from '../../src/core/virtual/FixedSizes.js';
import UniformSizes from '../../src/core/virtual/UniformSizes.js';
import { sizesFor } from '../../src/core/virtual/sizeModels.js';

describe('virtual size models', () => {
    it('computes offsets, indices, and overscanned ranges for fixed sizes', () => {
        const sizes = new FixedSizes({ itemSize: 20 });
        sizes.count = 100;
        expect(sizes.totalSize).toBe(2000);
        expect(sizes.offsetOf(3)).toBe(60);
        expect(sizes.indexAt(59)).toBe(2);
        expect(sizes.indexAt(-10)).toBe(0);
        expect(sizes.indexAt(5000)).toBe(100);
        expect(sizes.rangeFor(200, 100, 2)).toEqual({ start: 8, end: 18 });
        expect(sizes.rangeFor(1950, 100, 2)).toEqual({ start: 95, end: 100 });
        expect(sizes.rangeFor(0, 100, Infinity)).toEqual({ start: 0, end: 100 });
    });

    it('measures uniform sizes from a rendered element and ignores hidden ones', () => {
        const sizes = new UniformSizes();
        expect(sizes.measured).toBeFalse();
        const hidden = { getBoundingClientRect: () => ({ height: 0 }) };
        expect(sizes.measure(hidden)).toBeFalse();
        expect(sizes.measured).toBeFalse();
        const row = { getBoundingClientRect: () => ({ height: 31 }) };
        expect(sizes.measure(row)).toBeTrue();
        expect(sizes.measured).toBeTrue();
        expect(sizes.size).toBe(31);
        expect(sizes.measure(row)).toBeFalse();
    });

    it('chooses fixed sizes for a positive item size and keeps reusable models', () => {
        const fixed = sizesFor({ itemSize: 30 });
        expect(fixed).toBeInstanceOf(FixedSizes);
        expect(sizesFor({ itemSize: 30 }, fixed)).toBe(fixed);
        expect(sizesFor({ itemSize: 40 }, fixed)).not.toBe(fixed);
        const uniform = sizesFor({});
        expect(uniform).toBeInstanceOf(UniformSizes);
        expect(sizesFor({ itemSize: 0 }, uniform)).toBe(uniform);
    });
});
