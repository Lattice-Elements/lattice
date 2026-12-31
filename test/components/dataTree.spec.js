import '../../src/all.js';
import LatticeComponent from '../../src/core/LatticeComponent.js';
import DataTreePresenter from '../../src/components/data-tree/DataTreePresenter.js';

function pad(index) {
    return String(index).padStart(2, '0');
}

function makeFolders(count, files = 20) {
    return Array.from({ length: count }, (_, index) => ({
        label: `Folder ${pad(index)}`,
        items: Array.from({ length: files }, (__, file) => ({
            label: `Folder ${pad(index)} File ${pad(file)}`,
        })),
    }));
}

function deferred() {
    const handlers = {};
    handlers.promise = new Promise((resolve, reject) => {
        Object.assign(handlers, { resolve, reject });
    });
    return handlers;
}

function nextScroll(element) {
    return new Promise(resolve => {
        element.addEventListener('scroll', resolve, { once: true });
    });
}

async function settle(promise) {
    await promise.catch(() => {});
    await null;
}

describe('ltc-data-tree', () => {
    let tree;
    let folders;

    function mount(attributes = '') {
        const container = document.createElement('div');
        container.innerHTML = `<ltc-data-tree aria-label="Files" ${attributes}></ltc-data-tree>`;
        tree = container.firstElementChild;
        tree.style.height = '240px';
        tree.style.width = '400px';
        document.body.append(tree);
        return tree;
    }

    function rows() {
        return [...tree.querySelectorAll('[role="treeitem"]')];
    }

    function rowFor(item) {
        return rows().find(row => row.textContent === item.label);
    }

    function labels() {
        return rows()
            .sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
                ? -1 : 1)
            .map(row => row.textContent);
    }

    function click(target, init = {}) {
        target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...init }));
    }

    function press(key, init = {}) {
        const event = new KeyboardEvent('keydown', {
            key, bubbles: true, cancelable: true, ...init,
        });
        document.activeElement.dispatchEvent(event);
        return event;
    }

    function record(type) {
        const details = [];
        tree.addEventListener(type, event => details.push(event.detail));
        return details;
    }

    beforeEach(() => {
        folders = makeFolders(50);
    });

    afterEach(() => tree?.remove());

    describe('rendering', () => {
        it('renders flat tree items that report their level, position, and expansion', () => {
            mount();
            tree.virtualize({ items: folders });
            const control = tree.querySelector('[role="tree"]');
            expect(control.getAttribute('aria-label')).toBe('Files');
            expect(rows().length).toBeLessThan(folders.length);
            const first = rowFor(folders[0]);
            expect(first.getAttribute('aria-level')).toBe('1');
            expect(first.getAttribute('aria-setsize')).toBe('50');
            expect(first.getAttribute('aria-posinset')).toBe('1');
            expect(first.getAttribute('aria-expanded')).toBe('false');
            expect(first.tabIndex).toBe(0);
        });

        it('renders every visible row when provisioned', () => {
            mount();
            tree.provision({ items: folders });
            expect(rows().length).toBe(50);
        });

        it('starts branches expanded from the expanded callback', () => {
            mount();
            tree.provision({ items: folders, expanded: folder => folder === folders[0] });
            const child = rowFor(folders[0].items[3]);
            expect(rows().length).toBe(70);
            expect(child.getAttribute('aria-level')).toBe('2');
            expect(child.getAttribute('aria-setsize')).toBe('20');
            expect(child.getAttribute('aria-posinset')).toBe('4');
            expect(child.hasAttribute('aria-expanded')).toBeFalse();
            expect(child.style.getPropertyValue('--ltc-data-tree-depth')).toBe('1');
            expect(rowFor(folders[1]).getAttribute('aria-expanded')).toBe('false');
        });

        it('reads children, labels, and row content from the provision', () => {
            mount();
            const nodes = [{ name: 'root', children: new Map([['a', { name: 'leaf' }]]) }];
            tree.provision({
                items: nodes,
                children: node => node.children?.values(),
                label: node => node.name,
                expanded: () => true,
                renderLabel(label, node) {
                    label.replaceChildren(node.name.toUpperCase());
                },
                render(row, node) {
                    row.dataset.name = node.name;
                },
            });
            expect(rows().map(row => row.textContent)).toEqual(['ROOT', 'LEAF']);
            expect(rows()[1].dataset.name).toBe('leaf');
        });

        it('applies a provision set before it is connected', () => {
            tree = document.createElement('ltc-data-tree');
            tree.virtualize({ items: folders });
            tree.style.height = '240px';
            document.body.append(tree);
            expect(rowFor(folders[0])).toBeDefined();
        });

        it('replays properties assigned before custom-element upgrade', () => {
            const tag = 'ltc-test-data-tree-replay';
            tree = document.createElement(tag);
            tree.selectionMode = 'multiple';
            customElements.define(tag, class extends LatticeComponent.present(
                DataTreePresenter
            ) {});
            document.body.append(tree);
            tree.provision({ items: folders });
            const control = tree.querySelector('[role="tree"]');
            expect(control.getAttribute('aria-multiselectable')).toBe('true');
        });

        it('builds once across reconnects and keeps rendering', () => {
            mount();
            tree.virtualize({ items: folders });
            tree.remove();
            document.body.append(tree);
            expect(tree.querySelectorAll('[role="tree"]').length).toBe(1);
            expect(rowFor(folders[0])).toBeDefined();
        });

        it('renders the rows in view again on refresh, keeping their state', () => {
            mount('selection-mode="none"');
            const checked = new Set();
            tree.virtualize({
                items: folders,
                render: (row, folder) => row.setAttribute('aria-checked', checked.has(folder)),
            });
            tree.expand(folders[0]);
            const row = rowFor(folders[0].items[1]);
            tree.scrollTop = row.offsetTop;
            const scrollTop = tree.scrollTop;
            checked.add(folders[0].items[1]);
            tree.refresh();
            expect(rowFor(folders[0].items[1])).toBe(row);
            expect(row.getAttribute('aria-checked')).toBe('true');
            expect(tree.isExpanded(folders[0])).toBeTrue();
            expect(tree.scrollTop).toBe(scrollTop);
        });

        it('ignores a refresh before the first provision', () => {
            mount();
            expect(() => tree.refresh()).not.toThrow();
            expect(rows()).toEqual([]);
        });
    });

    describe('expansion', () => {
        it('toggles a branch from its chevron and reports the change', () => {
            mount();
            tree.virtualize({ items: folders });
            const expanded = record('ltc-expand');
            const collapsed = record('ltc-collapse');
            click(rowFor(folders[0]).querySelector('[data-chevron]'));
            expect(tree.isExpanded(folders[0])).toBeTrue();
            expect(rowFor(folders[0]).getAttribute('aria-expanded')).toBe('true');
            expect(rowFor(folders[0].items[0])).toBeDefined();
            expect(expanded).toEqual([{ items: [folders[0]], source: 'pointer' }]);
            expect(tree.selection).toEqual([]);
            click(rowFor(folders[0]).querySelector('[data-chevron]'));
            expect(rowFor(folders[0].items[0])).toBeUndefined();
            expect(collapsed).toEqual([{ items: [folders[0]], source: 'pointer' }]);
        });

        it('expands, enters, leaves, and collapses with the horizontal arrows', () => {
            mount();
            tree.virtualize({ items: folders });
            tree.focus();
            press('ArrowRight');
            expect(tree.isExpanded(folders[0])).toBeTrue();
            press('ArrowRight');
            expect(document.activeElement).toBe(rowFor(folders[0].items[0]));
            press('ArrowLeft');
            expect(document.activeElement).toBe(rowFor(folders[0]));
            press('ArrowLeft');
            expect(tree.isExpanded(folders[0])).toBeFalse();
        });

        it('loads children only when a branch first expands with hasChildren', () => {
            mount();
            const loaded = [];
            const items = [{ label: 'Empty' }, ...folders.slice(0, 2)];
            tree.virtualize({
                items,
                hasChildren: item => item !== folders[1],
                children: item => {
                    loaded.push(item);
                    return item.items;
                },
            });
            expect(loaded).toEqual([]);
            expect(rowFor(items[0]).getAttribute('aria-expanded')).toBe('false');
            expect(rowFor(folders[1]).hasAttribute('aria-expanded')).toBeFalse();
            const expanded = record('ltc-expand');
            tree.expand(folders[0]);
            expect(loaded).toEqual([folders[0]]);
            expect(rowFor(folders[0].items[0])).toBeDefined();
            tree.expand(items[0]);
            expect(rowFor(items[0]).hasAttribute('aria-expanded')).toBeFalse();
            expect(tree.isExpanded(items[0])).toBeFalse();
            expect(expanded).toEqual([{ items: [folders[0]], source: 'api' }]);
        });

        it('shows a spinner while children load from a promise', async () => {
            mount();
            const load = deferred();
            tree.virtualize({ items: folders.slice(0, 2), hasChildren: () => true, children: () => load.promise });
            tree.expand(folders[0]);
            const row = rowFor(folders[0]);
            expect(row.getAttribute('aria-busy')).toBe('true');
            expect(row.getAttribute('aria-expanded')).toBe('true');
            expect(row.querySelector('[data-chevron]').getAttribute('name')).toBe('spinner');
            load.resolve(folders[0].items);
            await settle(load.promise);
            expect(rowFor(folders[0]).hasAttribute('aria-busy')).toBeFalse();
            expect(rowFor(folders[0]).querySelector('[data-chevron]').getAttribute('name'))
                .toBe('chevron-right');
            expect(rowFor(folders[0].items[0])).toBeDefined();
        });

        it('collapses a branch whose children fail to load and retries on expand', async () => {
            mount();
            const loads = [deferred(), deferred()];
            const children = jasmine.createSpy('children').and.returnValues(
                loads[0].promise, loads[1].promise
            );
            tree.virtualize({ items: folders.slice(0, 2), hasChildren: () => true, children });
            const errors = record('ltc-load-error');
            const collapsed = record('ltc-collapse');
            tree.expand(folders[0]);
            const error = new Error('offline');
            loads[0].reject(error);
            await settle(loads[0].promise);
            expect(errors).toEqual([{ item: folders[0], error }]);
            expect(collapsed).toEqual([{ items: [folders[0]], source: 'api' }]);
            expect(tree.isExpanded(folders[0])).toBeFalse();
            expect(rowFor(folders[0]).hasAttribute('aria-busy')).toBeFalse();
            tree.expand(folders[0]);
            loads[1].resolve([]);
            await settle(loads[1].promise);
            expect(children).toHaveBeenCalledTimes(2);
            expect(rowFor(folders[0]).hasAttribute('aria-expanded')).toBeFalse();
        });

        it('ignores children that arrive after a new provision', async () => {
            mount();
            const load = deferred();
            tree.virtualize({ items: folders.slice(0, 2), hasChildren: () => true, children: () => load.promise });
            tree.expand(folders[0]);
            tree.virtualize({ items: folders.slice(0, 2) });
            const rendered = rows().length;
            load.resolve([{ label: 'Stale' }]);
            await settle(load.promise);
            expect(rows().length).toBe(rendered);
            expect(labels()).not.toContain('Stale');
        });

        it('swaps the horizontal arrows in right-to-left trees', () => {
            mount('dir="rtl"');
            tree.virtualize({ items: folders });
            tree.focus();
            press('ArrowLeft');
            expect(tree.isExpanded(folders[0])).toBeTrue();
            press('ArrowRight');
            expect(tree.isExpanded(folders[0])).toBeFalse();
        });

        it('makes a collapsed branch active and deselects the rows it hid', () => {
            mount();
            tree.virtualize({ items: folders, expanded: () => true });
            tree.select([folders[0].items[5]]);
            const changes = record('ltc-selection-change');
            tree.collapse(folders[0]);
            expect(tree.activeItem).toBe(folders[0]);
            expect(tree.selection).toEqual([]);
            expect(changes).toEqual([{ selection: [], active: folders[0], source: 'api' }]);
        });

        it('expands and collapses every branch at once', () => {
            mount();
            tree.virtualize({ items: folders.slice(0, 3) });
            tree.expand(folders[1]);
            const expanded = record('ltc-expand');
            const collapsed = record('ltc-collapse');
            tree.expandAll();
            expect(expanded).toEqual([{ items: [folders[0], folders[2]], source: 'api' }]);
            expect(rows().length).toBeGreaterThan(3);
            tree.collapseAll();
            expect(collapsed[0].items.length).toBe(3);
            expect(rows().length).toBe(3);
            tree.collapseAll();
            expect(collapsed.length).toBe(1);
        });

        it('keeps expansion by key across provisions and expands new branches by callback', () => {
            mount();
            const expanded = folder => folder.label !== 'Folder 00';
            tree.virtualize({ items: folders.slice(0, 2), expanded });
            tree.expand(folders[0]);
            tree.collapse(folders[1]);
            tree.virtualize({ items: folders.slice(0, 3), expanded });
            expect(tree.isExpanded(folders[0])).toBeTrue();
            expect(tree.isExpanded(folders[1])).toBeFalse();
            expect(tree.isExpanded(folders[2])).toBeTrue();
        });

        it('expands ancestors to scroll an item into view or select it', () => {
            mount();
            tree.virtualize({ items: folders });
            const expanded = record('ltc-expand');
            tree.scrollToItem(folders[40].items[10]);
            expect(rowFor(folders[40].items[10])).toBeDefined();
            expect(expanded).toEqual([{ items: [folders[40]], source: 'api' }]);
            tree.select([folders[45].items[2]]);
            expect(tree.isExpanded(folders[45])).toBeTrue();
            expect(tree.activeItem).toBe(folders[45].items[2]);
        });
    });

    describe('selection', () => {
        it('selects a clicked row and moves focus with the arrows without selecting', () => {
            mount();
            tree.virtualize({ items: folders });
            const changes = record('ltc-selection-change');
            click(rowFor(folders[2]));
            expect(tree.selection).toEqual([folders[2]]);
            expect(rowFor(folders[2]).getAttribute('aria-selected')).toBe('true');
            expect(rowFor(folders[1]).getAttribute('aria-selected')).toBe('false');
            expect(changes.at(-1)).toEqual({
                selection: [folders[2]], active: folders[2], source: 'pointer',
            });
            press('ArrowDown');
            expect(document.activeElement).toBe(rowFor(folders[3]));
            expect(tree.selection).toEqual([folders[2]]);
            press('Enter');
            expect(tree.selection).toEqual([folders[3]]);
            press('ArrowDown');
            press(' ');
            expect(tree.selectedItems).toEqual([folders[4]]);
        });

        it('toggles with Ctrl, selects visible ranges with Shift, and selects all', () => {
            mount('selection-mode="multiple"');
            tree.virtualize({ items: folders.slice(0, 4), expanded: f => f === folders[1] });
            click(rowFor(folders[0]));
            click(rowFor(folders[1].items[1]), { shiftKey: true });
            expect(tree.selection).toEqual([
                folders[0], folders[1], folders[1].items[0], folders[1].items[1],
            ]);
            click(rowFor(folders[1]), { ctrlKey: true });
            expect(tree.selection.includes(folders[1])).toBeFalse();
            tree.collapse(folders[1]);
            expect(tree.selection).toEqual([folders[0]]);
            tree.focus();
            press('a', { ctrlKey: true });
            expect(tree.selection).toEqual(folders.slice(0, 4));
        });

        it('selects only leaves in leaf mode and toggles branches instead', () => {
            mount('selection-mode="leaf"');
            tree.virtualize({ items: folders });
            click(rowFor(folders[0]));
            expect(tree.isExpanded(folders[0])).toBeTrue();
            expect(tree.selection).toEqual([]);
            expect(rowFor(folders[0]).hasAttribute('aria-selected')).toBeFalse();
            click(rowFor(folders[0].items[1]));
            expect(tree.selection).toEqual([folders[0].items[1]]);
            press('ArrowUp');
            press('ArrowUp');
            press(' ');
            expect(tree.isExpanded(folders[0])).toBeFalse();
        });

        it('only moves focus in none mode', () => {
            mount('selection-mode="none"');
            tree.virtualize({ items: folders });
            click(rowFor(folders[2]));
            expect(tree.selection).toEqual([]);
            expect(tree.activeItem).toBe(folders[2]);
            expect(rowFor(folders[2]).hasAttribute('aria-selected')).toBeFalse();
        });

        it('selects the row under a context menu', () => {
            mount();
            tree.virtualize({ items: folders });
            rowFor(folders[3]).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
            expect(tree.selection).toEqual([folders[3]]);
        });

        it('focuses the next visible row whose label matches typed characters', () => {
            mount();
            tree.virtualize({ items: folders, expanded: f => f === folders[0] });
            tree.focus();
            press('f');
            expect(document.activeElement).toBe(rowFor(folders[0].items[0]));
        });

        it('moves the active row without selecting it', () => {
            mount();
            tree.virtualize({ items: folders });
            tree.moveActive(1);
            expect(tree.activeItem).toBe(folders[0]);
            tree.moveActive(2);
            expect(tree.activeItem).toBe(folders[2]);
            expect(tree.selection).toEqual([]);
        });

        it('moves the active row to the nearest earlier visible survivor of a provision', () => {
            mount();
            tree.virtualize({ items: folders });
            click(rowFor(folders[5]));
            const changes = record('ltc-selection-change');
            tree.virtualize({ items: folders.filter(folder => folder !== folders[5]) });
            expect(tree.selection).toEqual([folders[4]]);
            expect(changes).toEqual([{ selection: [folders[4]], active: folders[4], source: 'api' }]);
        });

        it('keeps the focused row rendered while the tree scrolls away', async () => {
            mount();
            tree.virtualize({ items: folders });
            tree.focus();
            const focused = document.activeElement;
            const scrolled = nextScroll(tree);
            tree.scrollTop = tree.scrollHeight;
            await scrolled;
            expect(focused.isConnected).toBeTrue();
            expect(document.activeElement).toBe(focused);
            expect(labels().at(-1)).toBe('Folder 49');
        });
    });
});
