import ComponentPresenter from '../../src/core/ComponentPresenter.js';
import LatticeComponent from '../../src/core/LatticeComponent.js';

const probeStyles = `
.ltc-test-style-probe {
    display: block;
    color: rgb(0, 0, 255);
    --ltc-test-style-probe: registered;
}`;

class ProbePresenter extends ComponentPresenter {
    static styles = probeStyles;
}

class StyleProbe extends LatticeComponent.present(ProbePresenter) {
    static defaultTagName = 'ltc-test-style-probe';
}

class AliasStyleProbe extends StyleProbe {}

class OtherPresenter extends ComponentPresenter {
    static styles = '.ltc-test-other-style-probe { display: inline; }';
}

class OtherStyleProbe extends LatticeComponent.present(OtherPresenter) {
    static defaultTagName = 'ltc-test-other-style-probe';
}

const sharedStyles = '.ltc-test-shared-style-probe { --ltc-test-shared: once; }';

class FirstSharingPresenter extends ComponentPresenter {
    static styles = [sharedStyles, '.ltc-test-first-sharing-probe { display: block; }'];
}

class FirstSharingProbe extends LatticeComponent.present(FirstSharingPresenter) {
    static defaultTagName = 'ltc-test-first-sharing-probe';
}

class SecondSharingPresenter extends ComponentPresenter {
    static styles = [sharedStyles, '.ltc-test-second-sharing-probe { display: block; }'];
}

class SecondSharingProbe extends LatticeComponent.present(SecondSharingPresenter) {
    static defaultTagName = 'ltc-test-second-sharing-probe';
}

class UnstyledPresenter extends ComponentPresenter {}

class UnstyledProbe extends LatticeComponent.present(UnstyledPresenter) {
    static defaultTagName = 'ltc-test-unstyled-probe';
}

for (const [tagName, Component] of [
    [StyleProbe.defaultTagName, StyleProbe],
    ['ltc-test-style-probe-alias', AliasStyleProbe],
    [OtherStyleProbe.defaultTagName, OtherStyleProbe],
    [FirstSharingProbe.defaultTagName, FirstSharingProbe],
    [SecondSharingProbe.defaultTagName, SecondSharingProbe],
    [UnstyledProbe.defaultTagName, UnstyledProbe],
])
    if (!customElements.get(tagName)) customElements.define(tagName, Component);


describe('component style manager', () => {
    let fixtures;

    beforeEach(() => {
        fixtures = [];
    });

    afterEach(() => {
        for (const fixture of fixtures) fixture.remove();
    });

    function createShadowRoot() {
        const host = document.createElement('div');
        const root = host.attachShadow({ mode: 'open' });
        document.body.append(host);
        fixtures.push(host);
        return root;
    }

    function mount(root, tagName = StyleProbe.defaultTagName) {
        const element = document.createElement(tagName);
        root.append(element);
        return element;
    }

    function styleElements(root) {
        const target = root.nodeType === Node.DOCUMENT_NODE ? root.head : root;
        return [...target.children].filter(element =>
            element.matches('style[data-lattice]')
        );
    }

    function occurrences(text, fragment) {
        return text.split(fragment).length - 1;
    }

    it('creates one style collection per root and deduplicates instances', () => {
        const root = createShadowRoot();
        const first = mount(root);
        mount(root);

        expect(styleElements(root).length).toBe(1);
        expect(first.nextElementSibling).toBe(styleElements(root)[0]);
        expect(occurrences(
            styleElements(root)[0].textContent,
            '--ltc-test-style-probe: registered'
        )).toBe(1);

        first.remove();
        root.append(first);
        expect(occurrences(
            styleElements(root)[0].textContent,
            '--ltc-test-style-probe: registered'
        )).toBe(1);
    });

    it('aggregates different component styles', () => {
        const root = createShadowRoot();
        mount(root);
        mount(root, OtherStyleProbe.defaultTagName);

        expect(styleElements(root).length).toBe(1);
        expect(styleElements(root)[0].textContent).toContain(probeStyles);
        expect(styleElements(root)[0].textContent).toContain(OtherPresenter.styles);
    });

    it('appends styles shared between components once', () => {
        const root = createShadowRoot();
        mount(root, FirstSharingProbe.defaultTagName);
        mount(root, SecondSharingProbe.defaultTagName);
        mount(root, SecondSharingProbe.defaultTagName);

        const text = styleElements(root)[0].textContent;
        expect(occurrences(text, '--ltc-test-shared: once')).toBe(1);
        expect(text).toContain('.ltc-test-first-sharing-probe');
        expect(text).toContain('.ltc-test-second-sharing-probe');
    });

    it('does not create a collection for components without styles', () => {
        const root = createShadowRoot();
        mount(root, UnstyledProbe.defaultTagName);

        expect(styleElements(root).length).toBe(0);
    });

    it('keeps document and shadow-root collections independent', () => {
        const root = createShadowRoot();
        mount(root);

        const frame = document.createElement('iframe');
        document.body.append(frame);
        fixtures.push(frame);
        frame.contentDocument.body.append(new StyleProbe());

        expect(styleElements(root).length).toBe(1);
        expect(styleElements(frame.contentDocument).length).toBe(1);
        expect(styleElements(root)[0]).not.toBe(styleElements(frame.contentDocument)[0]);
        expect(styleElements(frame.contentDocument)[0].parentNode)
            .toBe(frame.contentDocument.head);
    });

    it('wraps component styles in the lattice components layer', () => {
        const root = createShadowRoot();
        mount(root);
        const rules = [...styleElements(root)[0].sheet.cssRules].map(rule => rule.cssText);

        expect(rules[0]).toBe('@layer lattice.components, lattice.states;');
        expect(rules.filter(rule => rule.includes('--ltc-test-style-probe')).length).toBe(1);
        expect(rules.find(rule => rule.includes('--ltc-test-style-probe')))
            .toMatch(/^@layer lattice\.components/);
    });

    it('hides components with the hidden attribute despite their display rules', () => {
        const root = createShadowRoot();
        const element = mount(root);
        expect(getComputedStyle(element).display).toBe('block');

        element.hidden = true;
        expect(getComputedStyle(element).display).toBe('none');
    });

    it('lets consumer styles show a hidden component', () => {
        const root = createShadowRoot();
        const element = mount(root);
        element.hidden = true;
        const override = document.createElement('style');
        override.textContent = '.ltc-test-style-probe[hidden] { display: flex; }';
        root.append(override);

        expect(getComputedStyle(element).display).toBe('flex');
    });

    it('allows unlayered consumer styles to override component styles', () => {
        const root = createShadowRoot();
        const element = mount(root);
        const override = document.createElement('style');
        override.textContent = '.ltc-test-style-probe { color: rgb(255, 0, 0); }';
        root.append(override);

        expect(getComputedStyle(element).color).toBe('rgb(255, 0, 0)');
    });

    describe('with a consumer layer order', () => {
        const CONSUMER_STYLES = `
            @layer app, lattice.components, lattice.states, overrides;
            @layer app {
                .ltc-test-style-probe { color: rgb(255, 0, 0); opacity: 0.5; }
            }
            @layer overrides {
                .ltc-test-style-probe.overridden { color: rgb(0, 255, 0); }
                .ltc-test-style-probe.overridden[hidden] { display: flex; }
            }`;

        function createFrameDocument() {
            const frame = document.createElement('iframe');
            document.body.append(frame);
            fixtures.push(frame);
            return frame.contentDocument;
        }

        function mountWithConsumerStyles(root, styleTarget, mountTarget) {
            const consumer = document.createElement('style');
            consumer.textContent = CONSUMER_STYLES;
            styleTarget.append(consumer);
            const element = new StyleProbe();
            mountTarget.append(element);
            return { element, consumer, collection: styleElements(root)[0] };
        }

        function expectConsumerOrder({ element, consumer, collection }) {
            const style = element.ownerDocument.defaultView.getComputedStyle(element);
            expect(consumer.compareDocumentPosition(collection))
                .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
            expect(style.opacity).toBe('0.5');
            expect(style.color).toBe('rgb(0, 0, 255)');
            element.hidden = true;
            expect(style.display).toBe('none');
            element.classList.add('overridden');
            expect(style.color).toBe('rgb(0, 255, 0)');
            expect(style.display).toBe('flex');
        }

        it('places consumer layers below and above its own in a document', () => {
            const root = createFrameDocument();
            expectConsumerOrder(mountWithConsumerStyles(root, root.head, root.body));
        });

        it('places consumer layers below and above its own in a shadow root', () => {
            const root = createShadowRoot();
            expectConsumerOrder(mountWithConsumerStyles(root, root, root));
        });
    });

    it('adds and preserves stable component marker classes', () => {
        const root = createShadowRoot();
        const element = document.createElement(StyleProbe.defaultTagName);
        element.classList.add('consumer-class');
        root.append(element);

        expect(element.classList.contains(StyleProbe.defaultTagName)).toBeTrue();
        expect(element.classList.contains('consumer-class')).toBeTrue();
        expect(getComputedStyle(element).display).toBe('block');
    });

    it('uses the canonical marker and stylesheet for custom registrations', () => {
        const root = createShadowRoot();
        mount(root);
        const alias = mount(root, 'ltc-test-style-probe-alias');
        const style = styleElements(root)[0];

        expect(alias.classList.contains(StyleProbe.defaultTagName)).toBeTrue();
        expect(alias.classList.contains(alias.localName)).toBeFalse();
        expect(getComputedStyle(alias).display).toBe('block');
        expect(occurrences(
            style.textContent,
            '--ltc-test-style-probe: registered'
        )).toBe(1);
    });

    it('re-attaches its stylesheet when a router or view transition removes it', () => {
        const root = createShadowRoot();
        mount(root);
        const style = styleElements(root)[0];
        style.remove();

        expect(styleElements(root).length).toBe(0);

        const next = mount(root);
        expect(styleElements(root)).toEqual([style]);
        expect(getComputedStyle(next).display).toBe('block');
    });

    it('skips document style injection when static components CSS is marked', () => {
        const frame = document.createElement('iframe');
        document.body.append(frame);
        fixtures.push(frame);
        const doc = frame.contentDocument;
        const staticStyle = doc.createElement('style');
        staticStyle.dataset.latticeComponents = '';
        doc.head.append(staticStyle);

        const element = document.createElement(StyleProbe.defaultTagName);
        doc.body.append(element);
        expect(styleElements(doc).length).toBe(0);

        const shadowHost = doc.createElement('div');
        const shadowRoot = shadowHost.attachShadow({ mode: 'open' });
        doc.body.append(shadowHost);
        shadowRoot.append(document.createElement(StyleProbe.defaultTagName));
        expect(styleElements(shadowRoot).length).toBe(1);
    });
});
