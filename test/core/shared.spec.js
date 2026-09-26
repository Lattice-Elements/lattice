import { createFacade } from '../../src/core/shared.js';

describe('createFacade', () => {
    let root;

    beforeEach(() => {
        class Presenter {
            static properties = ['label'];
            static getters = ['length'];
            static methods = ['rename'];
        }

        root = document.createElement('div');
        root.presenter = {
            label: 'initial',
            get length() { return this.label.length; },
            rename(label) { this.label = label; return this; }
        };
        Object.defineProperties(root, createFacade(Presenter));
        document.body.append(root);
    });

    afterEach(() => root.remove());

    it('forwards property reads and writes to the presenter', () => {
        expect(root.label).toBe('initial');
        root.label = 'updated';
        expect(root.presenter.label).toBe('updated');
        expect(root.length).toBe(7);
    });

    it('preserves method arguments, return values and receiver', () => {
        expect(root.rename('new')).toBe(root.presenter);
        expect(root.label).toBe('new');
        expect(root.length).toBe(3);
    });

    it('creates read-only getters', () => {
        expect(() => { root.length = 10; }).toThrowError(TypeError);
    });
});
