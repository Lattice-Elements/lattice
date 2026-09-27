import { uniqueId } from '../../src/core/shared.js';

describe('uniqueId', () => {
    let elements;

    beforeEach(() => {
        elements = [];
    });

    afterEach(() => {
        for (const element of elements) element.remove();
    });

    function reserve(id) {
        const element = document.createElement('div');
        element.id = id;
        document.body.append(element);
        elements.push(element);
    }

    it('returns the preferred ID when it is available', () => {
        expect(uniqueId(document, 'available-id')).toBe('available-id');
    });

    it('adds a unique suffix when the preferred ID is already used', () => {
        reserve('reserved-id');

        const first = uniqueId(document, 'reserved-id');
        reserve(first);
        const second = uniqueId(document, 'reserved-id');

        expect(first).toMatch(/^reserved-id-\d+$/);
        expect(second).toMatch(/^reserved-id-\d+$/);
        expect(second).not.toBe(first);
    });
});
