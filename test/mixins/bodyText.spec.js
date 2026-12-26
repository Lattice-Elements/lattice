import LatticeComponent from '../../src/core/LatticeComponent.js';
import BadgePresenter from '../../src/components/badge/BadgePresenter.js';
import '../../src/all.js';

describe('BodyText', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.append(container);
    });

    afterEach(() => container.remove());

    function mount(markup) {
        container.innerHTML = markup;
        return container.firstElementChild;
    }

    function slot(host, name) {
        return host.querySelector(`[data-slot="${name}"]`);
    }

    it('changes a button label and keeps its control, prefix, suffix, and caret', () => {
        const button = mount(`<ltc-button caret aria-label="Save card">
            <i data-slot="prefix">P</i> Edit <i data-slot="suffix">S</i>
        </ltc-button>`);
        const { control } = button;
        const kept = [slot(button, 'prefix'), slot(button, 'suffix'), slot(button, 'body')];

        expect(button.text).toBe('Edit');
        button.text = 'Save';

        expect(button.text).toBe('Save');
        expect(slot(button, 'body').textContent).toBe('Save');
        expect(control.parentNode).toBe(button);
        for (const node of kept) expect(node.parentNode).toBe(control);
        expect(control.querySelector('.ltc-caret')).not.toBeNull();
        expect(control.getAttribute('aria-label')).toBe('Save card');
    });

    it('changes a tag label and keeps its prefix and remove button', () => {
        const tag = mount('<ltc-tag removable><i data-slot="prefix">P</i>Draft</ltc-tag>');
        const kept = [slot(tag, 'prefix'), slot(tag, 'body'), slot(tag, 'remove')];

        tag.text = 'Final';

        expect(tag.text).toBe('Final');
        expect([...tag.children]).toEqual(kept);
    });

    it('changes badge text, writing values as text and nullish values as empty', () => {
        const badge = mount('<ltc-badge>1</ltc-badge>');
        const body = slot(badge, 'body');

        badge.text = 2;
        expect(body.textContent).toBe('2');
        badge.text = '<b>3</b>';
        expect(body.childElementCount).toBe(0);
        expect(badge.text).toBe('<b>3</b>');
        badge.text = null;
        expect(badge.text).toBe('');
        expect(body.parentNode).toBe(badge);
    });

    it('replaces only unslotted content before the first connection', () => {
        const button = document.createElement('ltc-button');
        button.innerHTML = '<i data-slot="prefix">P</i><!-- note -->Edit';

        expect(button.text).toBe('Edit');
        button.text = 'Save';
        expect(button.text).toBe('Save');
        container.append(button);

        expect(button.text).toBe('Save');
        expect(slot(button, 'body').textContent).toBe('Save');
        expect(slot(button, 'prefix').textContent).toBe('P');
    });

    it('changes menu item and option labels and keeps their prefix and suffix', () => {
        for (const tag of ['ltc-menu-item', 'ltc-option']) {
            const item = mount(`<${tag}>
                <i data-slot="prefix">P</i> Cut <kbd data-slot="suffix">X</kbd>
            </${tag}>`);
            const kept = [slot(item, 'prefix'), slot(item, 'body'), slot(item, 'suffix')];

            expect(item.text).toBe('Cut');
            item.text = 'Copy';

            expect(item.text).toBe('Copy');
            expect(item.getTextLabel()).toBe('Copy');
            expect([...item.children]).toEqual(kept);
        }
    });

    it('keeps the spinner of a loading menu item out of its text before it builds', () => {
        const item = document.createElement('ltc-menu-item');
        item.append('Cut');
        item.loading = true;

        item.text = 'Copy';
        container.append(item);

        expect(item.text).toBe('Copy');
        expect(item.querySelectorAll('.ltc-loading-spinner').length).toBe(1);
    });

    it('changes a tab label and keeps its close button last', () => {
        const tab = mount('<ltc-tabs><ltc-tab value="a" closable> One </ltc-tab></ltc-tabs>')
            .firstElementChild;
        const close = slot(tab, 'close');

        expect(tab.text).toBe('One');
        tab.text = 'Two';

        expect(tab.text).toBe('Two');
        expect(tab.lastChild).toBe(close);
        expect(tab.childNodes.length).toBe(2);
        tab.text = '';
        tab.text = 'Three';
        expect(tab.lastChild).toBe(close);
        tab.closable = false;
        tab.text = 'Four';
        expect(tab.textContent).toBe('Four');
    });

    it('changes a tree item label and keeps its chevron and child items', () => {
        const item = mount(`<ltc-tree-item>Parent
            <ltc-tree-item>Child</ltc-tree-item>
        </ltc-tree-item>`);
        const chevron = item.querySelector('[name="chevron-right"]');
        const child = item.querySelector('ltc-tree-item');

        expect(item.text).toBe('Parent');
        item.text = 'Renamed';

        expect(item.text).toBe('Renamed');
        expect(item.selectionValue).toBe('Renamed');
        expect(chevron.parentNode).toBe(slot(item, 'body'));
        expect(item.childTreeItems).toEqual([child]);
        expect(child.text).toBe('Child');
    });

    it('replays text assigned before upgrade', () => {
        class LateBadge extends LatticeComponent.present(BadgePresenter) {
            static defaultTagName = 'ltc-late-text-badge';
        }
        const badge = mount('<ltc-late-text-badge>Old</ltc-late-text-badge>');
        badge.text = 'New';

        LateBadge.register();

        expect(badge.text).toBe('New');
        expect(slot(badge, 'body').textContent).toBe('New');
    });

    it('keeps its text across reconnects', () => {
        const badge = mount('<ltc-badge>Old</ltc-badge>');
        badge.text = 'New';

        badge.remove();
        container.append(badge);

        expect(badge.childNodes.length).toBe(1);
        expect(badge.text).toBe('New');
    });
});
