import '../../src/all.js';

describe('ltc-visually-hidden', () => {
    let container;

    afterEach(() => container?.remove());

    function mount(markup) {
        container = document.createElement('div');
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    it('hides its content visually but keeps it in the page', () => {
        const el = mount('<ltc-visually-hidden>Opens in a new window</ltc-visually-hidden>');
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);

        expect(el.textContent).toBe('Opens in a new window');
        expect(rect.width).toBeLessThanOrEqual(1);
        expect(rect.height).toBeLessThanOrEqual(1);
        expect(style.clipPath).toBe('inset(50%)');
        expect(style.display).not.toBe('none');
        expect(style.visibility).toBe('visible');
    });

    it('wins over ordinary styles on the host', () => {
        const el = mount(`<ltc-visually-hidden style="position: static; width: 200px;">
            Hidden
        </ltc-visually-hidden>`);

        expect(getComputedStyle(el).position).toBe('absolute');
        expect(el.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    });

    it('shows its content while something inside it has focus', () => {
        const el = mount(`<ltc-visually-hidden>
            <a href="#main">Skip to main content</a>
        </ltc-visually-hidden>`);
        const link = el.querySelector('a');

        link.focus();
        expect(getComputedStyle(el).position).toBe('static');
        expect(link.getBoundingClientRect().width).toBeGreaterThan(1);
        link.blur();
        expect(getComputedStyle(el).position).toBe('absolute');
    });
});
