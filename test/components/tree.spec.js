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
        tree.size = 'small';
        expect(tree.getAttribute('size')).toBe('small');
        tree.setAttribute('size', 'large');
        expect(tree.size).toBe('large');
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
