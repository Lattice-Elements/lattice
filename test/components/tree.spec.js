import '../../src/all.js';

describe('ltc-tree single selection', () => {
    let tree;

    beforeEach(() => {
        tree = document.createElement('ltc-tree');
        tree.innerHTML = `
            <ltc-tree-item>Parent
                <ltc-tree-item><span>Child</span></ltc-tree-item>
            </ltc-tree-item>
            <ltc-tree-item>Sibling</ltc-tree-item>`;
        document.body.append(tree);
    });

    afterEach(() => tree.remove());

    function items() {
        return [...tree.querySelectorAll('ltc-tree-item')];
    }

    it('constructs through document.createElement and marks the connected root', () => {
        expect(tree.presenter).toBeDefined();
        expect(tree.hasAttribute('data-tree-root')).toBeTrue();
        expect(tree.selectionMode).toBe('single');
        expect(tree.size).toBe('medium');
    });

    it('reflects selection mode and size in both directions', () => {
        tree.style.setProperty('--ltc-font-size-small', '12px');
        tree.style.setProperty('--ltc-font-size-medium', '16px');
        tree.style.setProperty('--ltc-font-size-large', '20px');

        expect(getComputedStyle(tree).fontSize).toBe('16px');
        tree.size = 'small';
        expect(tree.getAttribute('size')).toBe('small');
        expect(getComputedStyle(tree).fontSize).toBe('12px');
        tree.setAttribute('size', 'large');
        expect(tree.size).toBe('large');
        expect(getComputedStyle(tree).fontSize).toBe('20px');
        tree.selectionMode = 'single';
        expect(tree.getAttribute('selection-mode')).toBe('single');
    });

    it('selects a clicked item and deselects its predecessor', () => {
        const [parent, , sibling] = items();
        parent.click();
        expect(parent.selected).toBeTrue();
        sibling.click();
        expect(parent.selected).toBeFalse();
        expect(sibling.selected).toBeTrue();
        expect(tree.selection).toEqual(['Sibling']);
    });

    it('selects the nearest item for a click on nested label markup', () => {
        const [parent, child] = items();
        child.querySelector('span').click();
        expect(child.selected).toBeTrue();
        expect(parent.selected).toBeFalse();
        expect(tree.selection).toEqual(['Child']);
    });

    it('keeps a selected item selected when clicked again', () => {
        const [parent] = items();
        parent.click();
        parent.click();
        expect(parent.selected).toBeTrue();
        expect(tree.selection).toEqual(['Parent']);
    });

    it('ignores clicks on the tree background', () => {
        const [parent] = items();
        parent.click();
        tree.click();
        expect(tree.selection).toEqual(['Parent']);
    });

    it('expands via the chevron without selecting the item', () => {
        const [parent] = items();
        parent.querySelector('[name="chevron-right"]').click();
        expect(parent.expanded).toBeTrue();
        expect(parent.selected).toBeFalse();
        expect(tree.selection).toEqual([]);
    });

    it('handles one click once after reconnecting', () => {
        tree.remove();
        document.body.append(tree);
        tree.remove();
        document.body.append(tree);
        const select = spyOn(items()[0], 'select').and.callThrough();
        items()[0].click();
        expect(select).toHaveBeenCalledTimes(1);
    });
});

describe('ltc-tree selection values', () => {
    let tree;

    beforeEach(() => {
        tree = document.createElement('ltc-tree');
        tree.innerHTML = `
            <ltc-tree-item value="docs" expanded>Documents
                <ltc-tree-item>Proposal</ltc-tree-item>
            </ltc-tree-item>
            <ltc-tree-item>Images</ltc-tree-item>`;
        document.body.append(tree);
    });

    afterEach(() => tree.remove());

    function items() {
        return [...tree.querySelectorAll('ltc-tree-item')];
    }

    it('prefers the value attribute and falls back to the item label', () => {
        const [documents, proposal] = items();
        documents.click();
        expect(tree.selection).toEqual(['docs']);
        proposal.click();
        expect(tree.selection).toEqual(['Proposal']);
    });

    it('excludes child labels from an expanded parent without a value', () => {
        const [documents] = items();
        documents.removeAttribute('value');
        documents.click();
        expect(tree.selection).toEqual(['Documents']);
    });

    it('toggles items in multiple selection mode', () => {
        const [documents, , images] = items();
        tree.selectionMode = 'multiple';
        documents.click();
        images.click();
        expect(tree.selection).toEqual(['docs', 'Images']);
        documents.click();
        expect(tree.selection).toEqual(['Images']);
        expect(documents.selected).toBeFalse();
        expect(images.selected).toBeTrue();
    });

    it('publishes the selected values in ltc-selection-change', () => {
        const changes = [];
        tree.addEventListener('ltc-selection-change', event => {
            changes.push(event.detail.selection);
        });
        items()[2].click();
        expect(changes).toEqual([['Images']]);
    });
});

describe('ltc-tree selection changes', () => {
    let tree;
    let changes;

    function mount(attributes = '') {
        tree = document.createElement('ltc-tree');
        tree.innerHTML = `
            <ltc-tree-item value="a" selected>A</ltc-tree-item>
            <ltc-tree-item value="b">B</ltc-tree-item>
            <ltc-tree-item value="c">C</ltc-tree-item>`;
        for (const [name, value] of Object.entries(attributes))
            tree.setAttribute(name, value);
        changes = [];
        tree.addEventListener('ltc-selection-change', event => changes.push(event.detail));
        document.body.append(tree);
        return tree;
    }

    function item(value) {
        return tree.querySelector(`ltc-tree-item[value="${value}"]`);
    }

    afterEach(() => tree.remove());

    it('derives the selection from declared selected items without reporting it', () => {
        mount();
        expect(tree.selection).toEqual(['a']);
        expect(changes).toEqual([]);
    });

    it('reports one change for a click that moves a single selection', () => {
        mount();
        item('b').click();
        item('b').click();
        expect(changes).toEqual([{ selection: ['b'], source: 'pointer' }]);
    });

    it('reports keyboard choices with the keyboard source', () => {
        mount({ 'selection-mode': 'multiple' });
        item('c').dispatchEvent(new KeyboardEvent('keydown', {
            key: 'Enter', bubbles: true, cancelable: true,
        }));
        expect(changes).toEqual([{ selection: ['a', 'c'], source: 'keyboard' }]);
    });

    it('reports items selected in code with the api source', () => {
        mount({ 'selection-mode': 'multiple' });
        item('c').select();
        item('a').selected = false;
        expect(changes).toEqual([
            { selection: ['a', 'c'], source: 'api' },
            { selection: ['c'], source: 'api' },
        ]);
        expect(tree.selection).toEqual(['c']);
    });

    it('publishes changes made in code to subscribers', () => {
        mount({ publish: 'pages' });
        const router = document.createElement('div');
        router.setAttribute('subscribe', 'pages');
        router.onSelectionChange = jasmine.createSpy('onSelectionChange');
        document.body.append(router);
        item('b').select();
        router.remove();
        expect(router.onSelectionChange).toHaveBeenCalledWith(['a', 'b'], tree);
    });
});

describe('ltc-tree provision', () => {
    let tree;

    beforeEach(() => {
        tree = document.createElement('ltc-tree');
        tree.innerHTML = '<ltc-tree-item>Old</ltc-tree-item>';
        document.body.append(tree);
    });

    afterEach(() => tree.remove());

    it('replaces its items with nested items rendered from data', () => {
        tree.provision({
            items: [
                { name: 'Cards', items: [{ name: 'Forest' }, { name: 'Island' }] },
                { name: 'Sets' },
            ],
            render(element, item) {
                element.textContent = item.name;
            },
        });

        const [cards, sets] = tree.querySelectorAll(':scope > ltc-tree-item');
        expect(tree.querySelectorAll(':scope > ltc-tree-item').length).toBe(2);
        expect(tree.textContent).not.toContain('Old');
        expect(cards.querySelectorAll('ltc-tree-item').length).toBe(2);
        expect(sets.querySelectorAll('ltc-tree-item').length).toBe(0);
    });
});

describe('ltc-tree keyboard and ARIA', () => {
    const containers = [];

    afterEach(() => {
        for (const container of containers.splice(0)) container.remove();
    });

    function mount(attributes = '', items = DEFAULT_ITEMS) {
        const container = document.createElement('div');
        container.innerHTML = `<ltc-tree ${attributes}>${items}</ltc-tree>`;
        document.body.append(container);
        containers.push(container);
        return container.firstElementChild;
    }

    const DEFAULT_ITEMS = `
        <ltc-tree-item value="a">A
            <ltc-tree-item value="a1">A1</ltc-tree-item>
            <ltc-tree-item value="a2">A2</ltc-tree-item>
        </ltc-tree-item>
        <ltc-tree-item value="b" disabled>B</ltc-tree-item>
        <ltc-tree-item value="c">C</ltc-tree-item>`;

    function item(tree, value) {
        return tree.querySelector(`ltc-tree-item[value="${value}"]`);
    }

    function press(key) {
        document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {
            key, bubbles: true, cancelable: true,
        }));
        return document.activeElement.getAttribute('value');
    }

    function tabStops(tree) {
        return [...tree.querySelectorAll('[tabindex="0"]')].map(node => node.getAttribute('value'));
    }

    it('exposes tree, treeitem, and group roles with their states', () => {
        const tree = mount('selection-mode="multiple"');
        const parent = item(tree, 'a');

        expect(tree.getAttribute('role')).toBe('tree');
        expect(tree.getAttribute('aria-multiselectable')).toBe('true');
        expect(parent.getAttribute('role')).toBe('treeitem');
        expect(parent.querySelector('[data-slot="nodes"]').getAttribute('role')).toBe('group');
        expect(parent.getAttribute('aria-expanded')).toBe('false');
        expect(item(tree, 'c').hasAttribute('aria-expanded')).toBeFalse();
        expect(item(tree, 'b').getAttribute('aria-disabled')).toBe('true');
        expect(item(tree, 'c').hasAttribute('aria-selected')).toBeFalse();

        parent.expanded = true;
        item(tree, 'c').click();
        tree.selectionMode = 'single';

        expect(parent.getAttribute('aria-expanded')).toBe('true');
        expect(item(tree, 'c').getAttribute('aria-selected')).toBe('true');
        expect(tree.hasAttribute('aria-multiselectable')).toBeFalse();
    });

    it('keeps one tab stop, preferring a visible selected item', () => {
        expect(tabStops(mount())).toEqual(['a']);
        expect(tabStops(mount('', DEFAULT_ITEMS.replace('value="c"', 'value="c" selected'))))
            .toEqual(['c']);
        expect(tabStops(mount('', DEFAULT_ITEMS.replace('value="a1"', 'value="a1" selected'))))
            .toEqual(['a']);
    });

    it('moves through visible, enabled items without wrapping', () => {
        const tree = mount();
        item(tree, 'a').focus();

        expect(press('ArrowDown')).toBe('c');
        expect(press('ArrowDown')).toBe('c');
        expect(press('Home')).toBe('a');
        expect(press('ArrowUp')).toBe('a');
        expect(press('End')).toBe('c');
        expect(tabStops(tree)).toEqual(['c']);
    });

    it('expands and enters with the inward arrow and collapses and leaves with the outward one', () => {
        const tree = mount();
        const parent = item(tree, 'a');
        parent.focus();

        expect(press('ArrowRight')).toBe('a');
        expect(parent.expanded).toBeTrue();
        expect(press('ArrowRight')).toBe('a1');
        expect(press('ArrowDown')).toBe('a2');
        expect(press('ArrowRight')).toBe('a2');
        expect(press('ArrowLeft')).toBe('a');
        expect(press('ArrowLeft')).toBe('a');
        expect(parent.expanded).toBeFalse();
    });

    it('flips the inward and outward arrows in right-to-left trees', () => {
        const tree = mount('dir="rtl"');
        item(tree, 'a').focus();

        press('ArrowLeft');
        expect(item(tree, 'a').expanded).toBeTrue();
        expect(press('ArrowLeft')).toBe('a1');
        expect(press('ArrowRight')).toBe('a');
    });

    it('selects the focused item with Enter and Space', () => {
        const tree = mount('selection-mode="multiple"');
        item(tree, 'a').focus();

        press('Enter');
        press('End');
        press(' ');

        expect(tree.selection).toEqual(['a', 'c']);
    });

    it('focuses the next visible, enabled item whose label starts with the typed text', () => {
        const tree = mount('', `
            <ltc-tree-item value="apple">Apple
                <ltc-tree-item value="avocado">Avocado</ltc-tree-item>
            </ltc-tree-item>
            <ltc-tree-item value="apricot" disabled>Apricot</ltc-tree-item>
            <ltc-tree-item value="almond">Almond</ltc-tree-item>
            <ltc-tree-item value="banana">Banana</ltc-tree-item>`);
        item(tree, 'apple').focus();

        expect(press('a')).toBe('almond');
        expect(press('a')).toBe('apple');
        item(tree, 'apple').expanded = true;
        expect(press('a')).toBe('avocado');
        expect(press('x')).toBe('avocado');
        expect(tabStops(tree)).toEqual(['avocado']);
    });

    it('moves focus to an item that collapses around the focused child', () => {
        const tree = mount('', DEFAULT_ITEMS.replace('value="a"', 'value="a" expanded'));
        const parent = item(tree, 'a');
        item(tree, 'a2').focus();

        parent.expanded = false;

        expect(document.activeElement).toBe(parent);
        expect(tabStops(tree)).toEqual(['a']);
    });

    it('moves the tab stop to the first item when the current item is removed', () => {
        const tree = mount();
        item(tree, 'c').focus();

        item(tree, 'c').remove();

        expect(tabStops(tree)).toEqual(['a']);
    });

    it('emits ltc-expand and ltc-collapse for every change after it builds', () => {
        const events = [];
        const listener = event => events.push(`${event.type}:${event.target.value}`);
        document.addEventListener('ltc-expand', listener);
        document.addEventListener('ltc-collapse', listener);
        const tree = mount('', DEFAULT_ITEMS.replace('value="a"', 'value="a" expanded'));

        item(tree, 'a').expanded = false;
        item(tree, 'a').expanded = true;
        document.removeEventListener('ltc-expand', listener);
        document.removeEventListener('ltc-collapse', listener);

        expect(events).toEqual(['ltc-collapse:a', 'ltc-expand:a']);
    });
});

describe('ltc-tree nested item ownership', () => {
    const ITEMS = `
        <ltc-tree-item value="a" expanded>A
            <ltc-tree-item value="b" expanded>B
                <ltc-tree-item value="c" expanded>C
                    <ltc-tree-item value="d">D</ltc-tree-item>
                </ltc-tree-item>
            </ltc-tree-item>
        </ltc-tree-item>`;
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.append(container);
    });

    afterEach(() => container.remove());

    function createItem(value, ...children) {
        const item = document.createElement('ltc-tree-item');
        item.setAttribute('value', value);
        item.expanded = children.length > 0;
        item.append(value, ...children);
        return item;
    }

    function createNestedItems() {
        return createItem('a', createItem('b', createItem('c', createItem('d'))));
    }

    const assemblies = {
        'container innerHTML'() {
            container.innerHTML = `<ltc-tree>${ITEMS}</ltc-tree>`;
        },
        'innerHTML of a connected tree'() {
            container.append(document.createElement('ltc-tree'));
            container.firstElementChild.innerHTML = ITEMS;
        },
        'a detached fragment'() {
            const fragment = document.createDocumentFragment();
            const tree = document.createElement('ltc-tree');
            tree.append(createNestedItems());
            fragment.append(tree);
            container.append(fragment);
        },
        'append to a connected tree'() {
            container.append(document.createElement('ltc-tree'));
            container.firstElementChild.append(createNestedItems());
        },
        'append to a connected item'() {
            container.innerHTML = '<ltc-tree><ltc-tree-item value="a" expanded>A</ltc-tree-item></ltc-tree>';
            const child = createItem('b', createItem('c', createItem('d')));
            container.querySelector('ltc-tree-item').append(child);
        },
        'reconnecting'() {
            container.innerHTML = `<ltc-tree>${ITEMS}</ltc-tree>`;
            const tree = container.firstElementChild;
            tree.remove();
            container.append(tree);
        },
    };

    for (const [name, assemble] of Object.entries(assemblies)) {
        it(`reports selection at every depth after ${name}`, () => {
            assemble();
            const tree = container.querySelector('ltc-tree');
            const items = [...tree.querySelectorAll('ltc-tree-item')];
            const selections = [];
            tree.addEventListener('ltc-selection-change', event => {
                selections.push(event.detail.selection);
            });

            for (const item of items) item.click();

            expect(items.map(item => item.presenter.state.tree))
                .toEqual(items.map(() => tree.presenter));
            expect(selections).toEqual([['a'], ['b'], ['c'], ['d']]);
        });

        it(`starts with the first item as the only tab stop after ${name}`, () => {
            assemble();
            const stops = [...container.querySelectorAll('[tabindex="0"]')];
            expect(stops.map(item => item.getAttribute('value'))).toEqual(['a']);
        });
    }

    it('prefers a visible selected nested item as the tab stop', () => {
        const items = ITEMS.replace('value="d"', 'value="d" selected');
        container.innerHTML = `<ltc-tree>${items}</ltc-tree>`;
        const stops = [...container.querySelectorAll('[tabindex="0"]')];
        expect(stops.map(item => item.getAttribute('value'))).toEqual(['d']);
    });
});
