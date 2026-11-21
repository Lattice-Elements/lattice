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
        expect(tree.presenter.selection).toEqual([sibling]);
    });

    it('selects the nearest item for a click on nested label markup', () => {
        const [parent, child] = items();
        child.querySelector('span').click();
        expect(child.selected).toBeTrue();
        expect(parent.selected).toBeFalse();
        expect(tree.presenter.selection).toEqual([child]);
    });

    it('keeps a selected item selected when clicked again', () => {
        const [parent] = items();
        parent.click();
        parent.click();
        expect(parent.selected).toBeTrue();
        expect(tree.presenter.selection).toEqual([parent]);
    });

    it('ignores clicks on the tree background', () => {
        const [parent] = items();
        parent.click();
        tree.click();
        expect(tree.presenter.selection).toEqual([parent]);
    });

    it('expands via the chevron without selecting the item', () => {
        const [parent] = items();
        parent.querySelector('[name="chevron-right"]').click();
        expect(parent.expanded).toBeTrue();
        expect(parent.selected).toBeFalse();
        expect(tree.presenter.selection).toEqual([]);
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
