import ComponentPresenter from '../../src/core/ComponentPresenter.js';

class SectionPresenter extends ComponentPresenter.with() {
    get slots() {
        return {
            prefix: null,
            body: () => this.createBodySlot('div'),
            suffix: null,
        };
    }
}

function sectionedRoot() {
    const root = document.createElement('div');
    // Deliberately out of order: suffix, body text, prefix.
    root.innerHTML
        = '<span data-slot="suffix">suffix</span>'
        + 'body text'
        + '<span data-slot="prefix">prefix</span>';
    return root;
}

function slotOrder(root, presenter) {
    return [...root.children].map(node =>
        node === presenter.body ? 'body' : presenter.getSlotKey(node));
}

describe('ComponentPresenter slot construction', () => {
    let root;
    let presenter;

    beforeEach(() => {
        root = sectionedRoot();
        presenter = new SectionPresenter(root);
        document.body.append(root);
    });

    afterEach(() => root.remove());

    it('normalizes out-of-order sections into slot order on build', () => {
        presenter.build();
        expect(slotOrder(root, presenter)).toEqual(['prefix', 'body', 'suffix']);
    });

    it('wraps unkeyed content in a body div exposed as presenter.body', () => {
        presenter.build();
        expect(presenter.body).not.toBeUndefined();
        expect(presenter.body.tagName).toBe('DIV');
        expect(presenter.body.dataset?.slot).toBe('body');
        expect(presenter.body.textContent).toContain('body text');
    });

    it('treats unknown data-ltc-* keys as body content', () => {
        root.insertAdjacentHTML('beforeend', '<span data-slot="foter">typo</span>');
        presenter.build();
        const typo = root.querySelector('[data-slot="foter"]');
        expect(presenter.body.contains(typo)).toBeTrue();
    });

    it('attaches an empty body wrapper so card.body stays a valid append target', () => {
        root.innerHTML = '<span data-slot="prefix">prefix</span>';
        presenter.build();
        expect(presenter.body.isConnected).toBeTrue();
        expect(presenter.body.childNodes.length).toBe(0);
    });

    it('does nothing when a component declares no slots', () => {
        const plain = new (ComponentPresenter.with())(document.createElement('div'));
        plain.build();
        expect(plain.body).toBeUndefined();
    });

    it('routes non-body sections through attach() so buttons can redirect them', () => {
        const attached = [];
        class RedirectPresenter extends ComponentPresenter.with() {
            get slots() {
                return { body: () => this.createBodySlot() };
            }

            attach(key, ...nodes) {
                attached.push(...nodes);
            }
        }
        const redirect = new RedirectPresenter(sectionedRoot());
        redirect.build();
        // Everything is body here, so the single body wrapper goes through attach().
        expect(attached).toEqual([redirect.body]);
        expect(redirect.body.textContent).toContain('body text');
    });

    describe('re-entrant buildSlots()', () => {
        beforeEach(() => presenter.build());

        it('absorbs late-appended nodes without crashing or duplicating', () => {
            const late = document.createElement('span');
            late.textContent = 'late body';
            root.append(late);
            expect(() => presenter.buildSlots()).not.toThrow();
            expect(presenter.body.contains(late)).toBeTrue();
        });

        it('keeps exactly one body wrapper with no nesting', () => {
            root.append(document.createElement('em'));
            presenter.buildSlots();
            expect(root.querySelectorAll('[data-slot="body"]').length).toBe(1);
            expect(presenter.body.querySelector('[data-slot="body"]')).toBeNull();
        });
    });
});

describe('ComponentPresenter mixin lifecycle', () => {
    it('merges defaults, applies initial values and runs afterBuild once', () => {
        let afterBuildCount = 0;
        const mixin = {
            id: 'Lifecycle',
            init() { return { status: 'default' }; },
            afterBuild() { afterBuildCount++; },
        };
        class Presenter extends ComponentPresenter.with(mixin) {
            constructor(root) {
                super(root, { status: 'initial' });
            }
        }
        const presenter = new Presenter(document.createElement('div'));

        expect(presenter.state.status).toBe('initial');
        expect(afterBuildCount).toBe(0);
        presenter.build();
        presenter.build();
        expect(afterBuildCount).toBe(1);
    });

    it('keeps a sync property separate from the afterBuild hook', () => {
        const Sync = {
            id: 'Sync',
            props: ['sync'],
            get sync() { return this.host.dataset.sync; },
        };
        class Presenter extends ComponentPresenter.with(Sync) {}
        const host = document.createElement('div');
        host.dataset.sync = 'width';
        const presenter = new Presenter(host);

        expect(() => presenter.build()).not.toThrow();
        expect(presenter.sync).toBe('width');
    });
});
