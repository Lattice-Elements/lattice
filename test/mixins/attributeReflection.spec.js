import ComponentPresenter from '../../src/core/ComponentPresenter.js';
import LatticeComponent from '../../src/core/LatticeComponent.js';
import Size from '../../src/mixins/Size.js';
import '../../src/components.js';

function sizedPresenter(root = document.createElement('div')) {
    return new (ComponentPresenter.with(Size))(root);
}

describe('attribute reflection (Size/Variant/Color)', () => {
    it('writes nothing to the DOM before build', () => {
        const root = document.createElement('div');
        const presenter = sizedPresenter(root);
        presenter.size = 'large';
        expect(root.hasAttribute('size')).toBeFalse();
    });

    it('reflects property sets to attributes after build', () => {
        const root = document.createElement('div');
        const presenter = sizedPresenter(root);
        presenter.build();
        presenter.size = 'large';
        expect(root.getAttribute('size')).toBe('large');
        expect(presenter.state.size).toBe('large');
    });

    it('skips the DOM write when attribute already matches state', () => {
        const root = document.createElement('div');
        const presenter = sizedPresenter(root);
        presenter.build();
        const spy = spyOn(root, 'setAttribute').and.callThrough();
        presenter.size = 'large';
        expect(spy).toHaveBeenCalledTimes(1);
        presenter.syncAttributeState('size');
        expect(spy).toHaveBeenCalledTimes(1);
    });

    it('picks up initial HTML attributes on upgrade', () => {
        const el = document.createElement('ltc-button');
        el.setAttribute('size', 'large');
        document.body.append(el);
        try {
            expect(el.presenter.state.size).toBe('large');
            expect(el.getAttribute('size')).toBe('large');
        } finally {
            el.remove();
        }
    });

    it('round-trips attribute -> state -> attribute without looping', () => {
        const el = document.createElement('ltc-button');
        document.body.append(el);
        try {
            el.setAttribute('size', 'large');
            expect(el.presenter.state.size).toBe('large');
            el.size = 'small';
            expect(el.getAttribute('size')).toBe('small');
            expect(el.presenter.state.size).toBe('small');
        } finally {
            el.remove();
        }
    });

    it('replays pre-upgrade property sets through the setter', () => {
        const tag = 'ltc-test-replay';
        const el = document.createElement(tag);
        el.size = 'large';
        expect(Object.hasOwn(el, 'size')).toBeTrue();
        customElements.define(tag, class extends LatticeComponent.present({
            accessors: ['size']
        }) {
            static get observedAttributes() {
                return ['size'];
            }

            constructor() {
                super();
                this.presenter = new (ComponentPresenter.with(Size))(this);
            }
        });
        document.body.append(el);
        try {
            expect(el.presenter.state.size).toBe('large');
        } finally {
            el.remove();
        }
    });
});
