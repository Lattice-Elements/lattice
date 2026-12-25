import LatticeComponent from '../../src/core/LatticeComponent.js';
import ButtonGroupPresenter from '../../src/components/button-group/ButtonGroupPresenter.js';
import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';

describe('ltc-button-group', () => {
    let container;
    let style;

    beforeAll(() => {
        style = document.createElement('style');
        style.textContent = geometryStyles;
        document.head.append(style);
    });

    afterAll(() => style.remove());

    afterEach(() => container?.remove());

    function mount(markup) {
        container = document.createElement('div');
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    function gapsBetween(buttons) {
        const boxes = buttons.map(button => button.querySelector(':scope > button')
            .getBoundingClientRect());
        return boxes.slice(1).map((box, index) => box.left - boxes[index].right);
    }

    function radii(button) {
        const style = getComputedStyle(button.querySelector(':scope > button'));
        return [style.borderStartStartRadius, style.borderStartEndRadius];
    }

    it('is a group named by its label', () => {
        const el = mount('<ltc-button-group label="Alignment"></ltc-button-group>');

        expect(el.getAttribute('role')).toBe('group');
        expect(el.getAttribute('aria-label')).toBe('Alignment');
        el.label = 'Formatting';
        expect(el.getAttribute('label')).toBe('Formatting');
        expect(el.getAttribute('aria-label')).toBe('Formatting');
        el.label = null;
        expect(el.hasAttribute('aria-label')).toBeFalse();
    });

    it('replays a label assigned before custom-element upgrade', () => {
        const tag = 'ltc-test-button-group-replay';
        const el = document.createElement(tag);
        el.label = 'Early';
        customElements.define(tag, class extends LatticeComponent.present(
            ButtonGroupPresenter
        ) {});
        container = document.createElement('div');
        container.append(el);
        document.body.append(container);

        expect(el.getAttribute('role')).toBe('group');
        expect(el.getAttribute('aria-label')).toBe('Early');
    });

    it('keeps its role across reconnects without duplicating it', () => {
        const el = mount('<ltc-button-group label="Alignment"></ltc-button-group>');

        el.remove();
        container.append(el);
        expect(el.getAttribute('role')).toBe('group');
        expect(el.getAttribute('aria-label')).toBe('Alignment');
    });

    it('squares the inner corners of joined buttons', () => {
        const el = mount(`<ltc-button-group label="Alignment">
            <ltc-button>Left</ltc-button>
            <ltc-button>Center</ltc-button>
            <ltc-button>Right</ltc-button>
        </ltc-button-group>`);
        const [left, center, right] = el.querySelectorAll('.ltc-button');

        expect(radii(left)[1]).toBe('0px');
        expect(radii(center)).toEqual(['0px', '0px']);
        expect(radii(right)[0]).toBe('0px');
        expect(radii(left)[0]).not.toBe('0px');
        expect(radii(right)[1]).not.toBe('0px');
        expect(gapsBetween([left, center, right])).toEqual([-1, -1]);
    });

    it('joins buttons wrapped in tooltips and dropdowns', () => {
        const el = mount(`<ltc-button-group label="Actions">
            <ltc-tooltip content="First"><ltc-button>First</ltc-button></ltc-tooltip>
            <ltc-dropdown>
                <ltc-button data-slot="trigger" caret>More</ltc-button>
                <ltc-menu><ltc-menu-item>Item</ltc-menu-item></ltc-menu>
            </ltc-dropdown>
        </ltc-button-group>`);
        const [first, more] = el.querySelectorAll('.ltc-button');

        expect(radii(first)[1]).toBe('0px');
        expect(radii(more)[0]).toBe('0px');
        expect(radii(first)[0]).not.toBe('0px');
        expect(radii(more)[1]).not.toBe('0px');
        expect(gapsBetween([first, more])).toEqual([-1]);
    });
});
