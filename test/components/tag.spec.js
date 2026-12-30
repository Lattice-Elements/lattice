import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';
import transitionStyles from '../../src/theme/transitions.css';
import typographyStyles from '../../src/theme/typography.css';

describe('ltc-tag', () => {
    let container;
    let style;

    beforeAll(() => {
        style = document.createElement('style');
        style.textContent = [geometryStyles, transitionStyles, typographyStyles].join('\n');
        document.head.append(style);
    });

    afterAll(() => style.remove());

    function mount(markup) {
        container = document.createElement('div');
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    function removeButton(tag) {
        return tag.querySelector(':scope > [data-slot="remove"]');
    }

    afterEach(() => container?.remove());

    it('defaults to a neutral, medium, filled-outline tag', () => {
        const tag = mount('<ltc-tag>Keyword</ltc-tag>');

        expect(tag.color).toBe('neutral');
        expect(tag.size).toBe('medium');
        expect(tag.variant).toBe('filled-outline');
        expect(tag.pill).toBeFalse();
        expect(tag.removable).toBeFalse();
    });

    it('round-trips its attributes and properties', () => {
        const tag = mount('<ltc-tag color="danger" variant="accent" pill>Keyword</ltc-tag>');
        expect(tag.color).toBe('danger');
        expect(tag.variant).toBe('accent');
        expect(tag.pill).toBeTrue();

        tag.color = 'success';
        tag.size = 'small';
        tag.pill = false;
        expect(tag.getAttribute('color')).toBe('success');
        expect(tag.getAttribute('size')).toBe('small');
        expect(tag.hasAttribute('pill')).toBeFalse();
    });

    it('places a prefix before the label', () => {
        const tag = mount(`<ltc-tag>
            Keyword<ltc-icon data-slot="prefix" library="core" name="check"></ltc-icon>
        </ltc-tag>`);

        expect(tag.firstElementChild.dataset.slot).toBe('prefix');
        expect(tag.querySelector('[data-slot="body"]').textContent.trim()).toBe('Keyword');
    });

    it('orders the prefix, label, suffix, and remove button', () => {
        const tag = mount(`<ltc-tag removable>
            <ltc-button data-slot="suffix" variant="icon"></ltc-button>
            Keyword
            <ltc-button data-slot="prefix" variant="icon"></ltc-button>
        </ltc-tag>`);

        expect([...tag.children].map(child => child.dataset.slot))
            .toEqual(['prefix', 'body', 'suffix', 'remove']);
        expect(tag.text).toBe('Keyword');
    });

    it('keeps its slotted buttons when its text changes', () => {
        const tag = mount(`<ltc-tag>
            <ltc-button data-slot="prefix" variant="icon"></ltc-button>
            Keyword
            <ltc-button data-slot="suffix" variant="icon"></ltc-button>
        </ltc-tag>`);
        tag.text = 'Changed';

        expect(tag.querySelectorAll('ltc-button').length).toBe(2);
        expect(tag.text).toBe('Changed');
    });

    function startInset(tag, child) {
        const border = parseFloat(getComputedStyle(tag).borderInlineStartWidth);
        return child.getBoundingClientRect().left - tag.getBoundingClientRect().left - border;
    }

    function endInset(tag, child) {
        const border = parseFloat(getComputedStyle(tag).borderInlineEndWidth);
        return tag.getBoundingClientRect().right - child.getBoundingClientRect().right - border;
    }

    it('halves its spacing beside icons at every size', () => {
        for (const size of ['small', 'medium', 'large']) {
            const plain = mount(`<ltc-tag size="${size}">Keyword</ltc-tag>`);
            const { paddingInlineStart: spacing } = getComputedStyle(plain);
            const iconSpacing = `${parseFloat(spacing) / 2}px`;
            container.remove();

            const both = mount(`<ltc-tag size="${size}">
                <ltc-button data-slot="prefix" variant="icon"></ltc-button>
                Keyword
                <ltc-button data-slot="suffix" variant="icon"></ltc-button>
            </ltc-tag>`);
            const prefix = both.querySelector('[data-slot="prefix"]');
            const suffix = both.querySelector('[data-slot="suffix"]');
            expect(`${startInset(both, prefix)}px`).toBe(iconSpacing);
            expect(`${endInset(both, suffix)}px`).toBe(iconSpacing);
            expect(getComputedStyle(both).columnGap).toBe(iconSpacing);
            container.remove();

            const removable = mount(`<ltc-tag size="${size}" removable>Keyword</ltc-tag>`);
            expect(`${endInset(removable, removeButton(removable))}px`).toBe(iconSpacing);
            expect(getComputedStyle(removable).paddingInlineStart).toBe(spacing);
            container.remove();
        }
    });

    it('shows a labelled, focusable remove button that emits ltc-remove', () => {
        const tag = mount('<ltc-tag removable>Keyword</ltc-tag>');
        const button = removeButton(tag);
        const removals = [];
        container.addEventListener('ltc-remove', event => removals.push(event.target));

        expect(button.querySelector('button').getAttribute('aria-label')).toBe('Remove');
        button.querySelector('button').focus();
        expect(document.activeElement).toBe(button.querySelector('button'));

        button.querySelector('button').click();
        expect(removals).toEqual([tag]);
        expect(tag.isConnected).toBeTrue();
    });

    it('adds and removes the remove button with the removable property', () => {
        const tag = mount('<ltc-tag>Keyword</ltc-tag>');
        expect(removeButton(tag)).toBeNull();

        tag.removable = true;
        expect(removeButton(tag)).not.toBeNull();

        tag.removable = false;
        expect(removeButton(tag)).toBeNull();
    });

    it('adds no whitespace to its text content for the remove button', async () => {
        const tag = mount('<ltc-tag removable>draw</ltc-tag>');
        await new Promise(resolve => { setTimeout(resolve); });

        expect(removeButton(tag).querySelector('svg path')).not.toBeNull();
        expect(tag.textContent).toBe('draw');
        expect(tag.text).toBe('draw');
    });

    it('takes a removable property set before upgrade', () => {
        container = document.createElement('div');
        const tag = document.createElement('ltc-tag');
        tag.removable = true;
        tag.textContent = 'Keyword';
        container.append(tag);
        document.body.append(container);

        expect(removeButton(tag)).not.toBeNull();
    });

    it('keeps one remove button and one label across reconnects', () => {
        const tag = mount('<ltc-tag removable>Keyword</ltc-tag>');

        tag.remove();
        container.append(tag);
        tag.remove();
        tag.removable = false;
        tag.removable = true;
        container.append(tag);

        expect(tag.querySelectorAll(':scope > [data-slot="remove"]').length).toBe(1);
        expect(tag.querySelectorAll(':scope > [data-slot="body"]').length).toBe(1);
    });

    it('fits its remove button when tag styles register before button styles', () => {
        container = document.createElement('div');
        document.body.append(container);
        const root = container.attachShadow({ mode: 'open' });
        root.innerHTML = '<ltc-tag removable>Keyword</ltc-tag>';
        const tag = root.querySelector('ltc-tag');

        const button = removeButton(tag).querySelector('button').getBoundingClientRect();
        const box = tag.getBoundingClientRect();
        expect(button.top).toBeGreaterThanOrEqual(box.top);
        expect(button.bottom).toBeLessThanOrEqual(box.bottom);
    });

    it('fits its remove button inside the tag at every size', () => {
        container = document.createElement('div');
        container.innerHTML = ['small', 'medium', 'large']
            .map(size => `<ltc-tag size="${size}" removable>Keyword</ltc-tag>`).join('');
        document.body.append(container);

        for (const tag of container.children) {
            const button = removeButton(tag).querySelector('button').getBoundingClientRect();
            const box = tag.getBoundingClientRect();
            expect(button.top).toBeGreaterThanOrEqual(box.top);
            expect(button.bottom).toBeLessThanOrEqual(box.bottom);
        }
    });
});
