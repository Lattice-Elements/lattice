import '../../src/all.js';
import LatticeTreeItem from '../../src/components/tree-item/LatticeTreeItem.js';

class AliasTreeItem extends LatticeTreeItem {}
AliasTreeItem.register('ltc-test-tree-item-alias');

describe('ltc-tree-item', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.append(container);
    });

    afterEach(() => container.remove());

    function item(label = 'Item') {
        const node = document.createElement('ltc-tree-item');
        node.textContent = label;
        return node;
    }

    function mount(...nodes) {
        container.append(...nodes);
    }

    function branch(node) {
        return node.querySelector(':scope > [data-slot="nodes"]');
    }

    function chevron(node) {
        return node.querySelector(':scope > [data-slot="body"] > [name="chevron-right"]');
    }

    it('builds a leaf label and empty branch without a chevron', () => {
        const leaf = item();
        mount(leaf);
        expect(leaf.querySelector('[data-slot="body"]').textContent).toBe('Item');
        expect(branch(leaf).children.length).toBe(0);
        expect(chevron(leaf)).toBeNull();
        expect(leaf.selected).toBeFalse();
        expect(leaf.expanded).toBeFalse();
        expect(leaf.disabled).toBeFalse();
    });

    it('routes nested declarative items into their immediate branches', () => {
        const parent = item('Parent');
        const child = item('Child');
        const grandchild = item('Grandchild');
        child.append(grandchild);
        parent.append(child);
        mount(parent);
        expect([...branch(parent).children]).toEqual([child]);
        expect([...branch(child).children]).toEqual([grandchild]);
        expect(chevron(parent)).not.toBeNull();
        expect(chevron(child)).not.toBeNull();
        expect(chevron(grandchild)).toBeNull();
    });

    it('appends multiple items before first connection', () => {
        const parent = item();
        const children = [item('A'), item('B')];
        parent.append(...children);
        mount(parent);
        expect([...branch(parent).children]).toEqual(children);
    });

    it('appends only tree items to a built branch in argument order', () => {
        const parent = item();
        mount(parent);
        const children = [item('A'), item('B')];
        parent.append(...children);
        expect([...branch(parent).children]).toEqual(children);
        expect(chevron(parent)).not.toBeNull();
    });

    it('preserves ordinary host insertion for text and non-tree elements', () => {
        const parent = item();
        mount(parent);
        const text = document.createTextNode('text');
        const span = document.createElement('span');
        parent.append('prefix', text, span);
        expect(text.parentNode).toBe(parent);
        expect(span.parentNode).toBe(parent);
        expect(parent.childNodes[parent.childNodes.length - 3].textContent).toBe('prefix');
        expect(branch(parent).children.length).toBe(0);
    });

    it('routes mixed arguments to their respective destinations', () => {
        const parent = item();
        mount(parent);
        const child = item();
        const span = document.createElement('span');
        parent.append(span, child, 'tail');
        expect(child.parentNode).toBe(branch(parent));
        expect(span.parentNode).toBe(parent);
        expect(parent.lastChild.textContent).toBe('tail');
    });

    it('accepts append with no arguments', () => {
        const parent = item();
        mount(parent);
        expect(() => parent.append()).not.toThrow();
        expect(chevron(parent)).toBeNull();
    });

    it('recognizes custom registrations of tree items', () => {
        const parent = item();
        const child = document.createElement('ltc-test-tree-item-alias');
        mount(parent);
        parent.append(child);
        expect(child.parentNode).toBe(branch(parent));
    });

    it('keeps the chevron until the last child is removed', () => {
        const parent = item();
        const first = item();
        const last = item();
        parent.append(first, last);
        mount(parent);
        first.remove();
        expect(chevron(parent)).not.toBeNull();
        last.remove();
        expect(chevron(parent)).toBeNull();
        expect(last.presenter.parentTreeItem).toBeNull();
    });

    it('exposes its parent and child tree items', () => {
        const parent = item('Parent');
        const first = item('First');
        const last = item('Last');
        const grandchild = item('Grandchild');
        first.append(grandchild);
        parent.append(first, last);

        expect(first.parentTreeItem).toBe(parent);
        expect(parent.childTreeItems).toEqual([first, last]);
        mount(parent);

        expect(parent.parentTreeItem).toBeNull();
        expect(first.parentTreeItem).toBe(parent);
        expect(grandchild.parentTreeItem).toBe(first);
        expect(parent.childTreeItems).toEqual([first, last]);
        expect(last.childTreeItems).toEqual([]);
    });

    it('updates its parent and child tree items as items move', () => {
        const oldParent = item('Old');
        const newParent = item('New');
        const child = item('Child');
        oldParent.append(child);
        mount(oldParent, newParent);

        newParent.append(child);
        expect(oldParent.childTreeItems).toEqual([]);
        expect(newParent.childTreeItems).toEqual([child]);
        expect(child.parentTreeItem).toBe(newParent);

        newParent.remove();
        expect(child.parentTreeItem).toBe(newParent);
        container.append(newParent);
        expect(newParent.childTreeItems).toEqual([child]);

        child.remove();
        expect(child.parentTreeItem).toBeNull();
        expect(newParent.childTreeItems).toEqual([]);
    });

    it('has no parent tree item at the top of a tree or in a nested tree', () => {
        const tree = document.createElement('ltc-tree');
        const root = item('Root');
        tree.append(root);
        mount(tree);
        const nestedTree = document.createElement('ltc-tree');
        const nested = item('Nested');
        nestedTree.append(nested);
        root.querySelector('[data-slot="body"]').append(nestedTree);

        expect(root.parentTreeItem).toBeNull();
        expect(nested.parentTreeItem).toBeNull();
    });

    it('updates both parents when a child moves between branches', () => {
        const oldParent = item();
        const newParent = item();
        const child = item();
        oldParent.append(child);
        mount(oldParent, newParent);
        newParent.append(child);
        expect(chevron(oldParent)).toBeNull();
        expect(chevron(newParent)).not.toBeNull();
        expect(child.presenter.parentTreeItem).toBe(newParent.presenter);
    });

    it('changes only the immediate owner when a deep leaf is removed', () => {
        const root = item();
        let parent = root;
        for (let depth = 0; depth < 32; depth++) {
            const child = item();
            parent.append(child);
            parent = child;
        }
        mount(root);
        const leaf = parent;
        const ancestors = [root, ...root.querySelectorAll('ltc-tree-item')].slice(0, -1);
        const synchronizers = ancestors.map(node => spyOn(node.presenter, 'syncChevron').and.callThrough());
        leaf.remove();
        for (const synchronize of synchronizers.slice(0, -1))
            expect(synchronize).not.toHaveBeenCalled();
        expect(synchronizers.at(-1)).toHaveBeenCalledTimes(1);
    });

    it('reconnects without duplicating slots or chevrons', () => {
        const parent = item();
        parent.append(item());
        mount(parent);
        const originalBranch = branch(parent);
        const originalChevron = chevron(parent);
        parent.remove();
        mount(parent);
        expect(branch(parent)).toBe(originalBranch);
        expect(chevron(parent)).toBe(originalChevron);
        expect(parent.querySelectorAll(':scope > [data-slot="nodes"]').length).toBe(1);
    });

    it('resynchronizes a branch edited while disconnected', () => {
        const parent = item();
        const child = item();
        parent.append(child);
        mount(parent);
        parent.remove();
        child.remove();
        mount(parent);
        expect(chevron(parent)).toBeNull();
    });

    it('supports select and deselect through the element facade', () => {
        const leaf = item();
        mount(leaf);
        leaf.select();
        expect(leaf.selected).toBeTrue();
        expect(leaf.hasAttribute('selected')).toBeTrue();
        leaf.deselect();
        expect(leaf.selected).toBeFalse();
        expect(leaf.hasAttribute('selected')).toBeFalse();
    });

    it('scales its row height with the font size', () => {
        const leaf = item();
        leaf.text = 'Leaf';
        mount(leaf);
        const rowHeight = () => leaf.getBoundingClientRect().height;
        leaf.style.fontSize = '10px';
        const small = rowHeight();
        leaf.style.fontSize = '20px';

        expect(rowHeight() / small).toBeCloseTo(2, 0);
    });

    it('uses expanded for both branch visibility and chevron activation', () => {
        const parent = item();
        parent.append(item());
        mount(parent);
        expect(getComputedStyle(branch(parent)).display).toBe('none');
        chevron(parent).click();
        expect(parent.expanded).toBeTrue();
        expect(getComputedStyle(branch(parent)).display).not.toBe('none');
        chevron(parent).click();
        expect(parent.expanded).toBeFalse();
        expect(getComputedStyle(branch(parent)).display).toBe('none');
    });

    it('reflects declarative selected, disabled, and expanded attributes', () => {
        const leaf = item();
        for (const attribute of ['selected', 'disabled', 'expanded'])
            leaf.setAttribute(attribute, '');
        mount(leaf);
        expect(leaf.selected).toBeTrue();
        expect(leaf.disabled).toBeTrue();
        expect(leaf.expanded).toBeTrue();
    });

    describe('icon slots', () => {
        function iconsOf(node) {
            return [...node.querySelector(':scope > [data-slot="body"]').children]
                .filter(child => child.matches('.ltc-chevron, [data-slot$="-icon"]'));
        }

        function shown(node) {
            return getComputedStyle(node).display !== 'none';
        }

        it('swaps its own expand and collapse icons for the chevron', () => {
            container.innerHTML = `<ltc-tree><ltc-tree-item>Parent
                <span data-slot="expand-icon">+</span>
                <span data-slot="collapse-icon">-</span>
                <ltc-tree-item>Child</ltc-tree-item>
            </ltc-tree-item></ltc-tree>`;
            const parent = container.querySelector('ltc-tree-item');
            const [expand, collapse] = iconsOf(parent);

            expect(iconsOf(parent).length).toBe(2);
            expect(expand.textContent).toBe('+');
            expect(parent.text).toBe('Parent');
            expect(shown(expand)).toBeTrue();
            expect(shown(collapse)).toBeFalse();
            expand.click();
            expect(parent.expanded).toBeTrue();
            expect(parent.selected).toBeFalse();
            expect(shown(expand)).toBeFalse();
            expect(shown(collapse)).toBeTrue();
            collapse.click();
            expect(parent.expanded).toBeFalse();
        });

        it('copies the tree icons into items that have none of their own', () => {
            container.innerHTML = `<ltc-tree>
                <span data-slot="expand-icon" id="tree-expand"><b id="tree-mark">+</b></span>
                <span data-slot="collapse-icon">-</span>
                <ltc-tree-item>First<ltc-tree-item>A</ltc-tree-item></ltc-tree-item>
                <ltc-tree-item>Second
                    <i data-slot="expand-icon">open</i>
                    <ltc-tree-item>B</ltc-tree-item>
                </ltc-tree-item>
                <ltc-tree-item>Leaf</ltc-tree-item>
            </ltc-tree>`;
            const tree = container.querySelector('ltc-tree');
            const [first, second, leaf] = tree.querySelectorAll(':scope > ltc-tree-item');

            expect(shown(tree.querySelector(':scope > [data-slot="expand-icon"]'))).toBeFalse();
            expect(iconsOf(first).map(icon => icon.textContent)).toEqual(['+', '-']);
            expect(iconsOf(first)[0].hasAttribute('id')).toBeFalse();
            expect(iconsOf(first)[0].querySelector('[id]')).toBeNull();
            expect(iconsOf(second).map(icon => icon.textContent)).toEqual(['open', '-']);
            expect(iconsOf(leaf)).toEqual([]);
            expect(container.querySelectorAll('#tree-expand').length).toBe(1);
        });

        it('removes and restores its icons with its last child, without duplicates', () => {
            container.innerHTML = `<ltc-tree><ltc-tree-item>Parent
                <span data-slot="expand-icon">+</span>
                <ltc-tree-item>Child</ltc-tree-item>
            </ltc-tree-item></ltc-tree>`;
            const parent = container.querySelector('ltc-tree-item');
            const child = parent.querySelector('ltc-tree-item');

            expect(iconsOf(parent).length).toBe(2);
            child.remove();
            expect(iconsOf(parent)).toEqual([]);
            parent.append(child);
            parent.remove();
            container.querySelector('ltc-tree').append(parent);
            expect(iconsOf(parent).length).toBe(2);
            expect(iconsOf(parent)[1].matches('.ltc-chevron[data-slot="collapse-icon"]'))
                .toBeTrue();
        });
    });
});
