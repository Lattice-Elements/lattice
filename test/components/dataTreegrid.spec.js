import '../../src/all.js';
import LatticeComponent from '../../src/core/LatticeComponent.js';
import DataTreegridPresenter from '../../src/components/data-treegrid/DataTreegridPresenter.js';

const COLUMNS = [
    { label: 'Name', data: record => record.name },
    { id: 'formId', label: 'Form ID', data: record => record.formId },
];

function pad(value) {
    return String(value).padStart(2, '0');
}

function makePlugins(count, groups = 3, records = 10) {
    return Array.from({ length: count }, (_, plugin) => ({
        name: `Plugin ${pad(plugin)}`,
        formId: plugin,
        items: Array.from({ length: groups }, (__, group) => ({
            name: `Plugin ${pad(plugin)} Group ${pad(group)}`,
            formId: group,
            items: Array.from({ length: records }, (___, record) => ({
                name: `Plugin ${pad(plugin)} Group ${pad(group)} Record ${pad(record)}`,
                formId: records - record,
            })),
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

async function settle(promise) {
    await promise.catch(() => {});
    await null;
}

describe('ltc-data-treegrid', () => {
    let grid;
    let plugins;

    function mount(attributes = '') {
        const container = document.createElement('div');
        container.innerHTML = `<ltc-data-treegrid aria-label="Records" ${attributes}>
            </ltc-data-treegrid>`;
        grid = container.firstElementChild;
        grid.style.height = '240px';
        grid.style.width = '400px';
        document.body.append(grid);
        grid.columns = COLUMNS;
        return grid;
    }

    function rows() {
        return [...grid.querySelectorAll('tbody > tr:not([data-spacer])')]
            .sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
                ? -1 : 1);
    }

    function rowFor(record) {
        return rows().find(row => row.cells[0].textContent === record.name);
    }

    function names() {
        return rows().map(row => row.cells[0].textContent);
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
        grid.addEventListener(type, event => details.push(event.detail));
        return details;
    }

    beforeEach(() => {
        plugins = makePlugins(30);
    });

    afterEach(() => grid?.remove());

    describe('rendering', () => {
        it('renders a native treegrid whose rows report their place in the hierarchy', () => {
            mount();
            grid.virtualize({ items: plugins, expanded: plugin => plugin === plugins[0] });
            const table = grid.querySelector('table');
            expect(table.getAttribute('role')).toBe('treegrid');
            expect(table.getAttribute('aria-rowcount')).toBe(String(30 + 3 + 1));
            const branch = rowFor(plugins[0]);
            expect(branch.getAttribute('aria-level')).toBe('1');
            expect(branch.getAttribute('aria-expanded')).toBe('true');
            expect(branch.getAttribute('aria-posinset')).toBe('1');
            expect(branch.getAttribute('aria-setsize')).toBe('30');
            const group = rowFor(plugins[0].items[1]);
            expect(group.getAttribute('aria-level')).toBe('2');
            expect(group.getAttribute('aria-posinset')).toBe('2');
            expect(group.getAttribute('aria-expanded')).toBe('false');
            expect(group.style.getPropertyValue('--ltc-data-treegrid-depth')).toBe('1');
            expect(group.getAttribute('aria-rowindex')).toBe('4');
        });

        it('puts the chevron beside the first column content and fills other cells', () => {
            const rendered = [];
            mount();
            grid.columns = [
                { ...COLUMNS[0], renderCell: (cell, item) => rendered.push([cell, item]) },
                COLUMNS[1],
            ];
            grid.provision({ items: plugins.slice(0, 1) });
            const [first, second] = rows()[0].cells;
            expect(first.querySelector('[data-chevron]').localName).toBe('ltc-icon');
            expect(rendered).toEqual([[first.querySelector('[data-content]'), plugins[0]]]);
            expect(second.textContent).toBe('0');
        });

        it('renders only the rows near the visible area when virtualized', () => {
            mount();
            grid.virtualize({ items: plugins, expanded: () => true });
            expect(grid.querySelector('table').getAttribute('aria-rowcount'))
                .toBe(String(30 * 34 + 1));
            expect(rows().length).toBeLessThan(60);
        });

        it('maps the content beside the chevron to the first column', () => {
            mount();
            grid.provision({ items: plugins.slice(0, 1) });
            const [first, second] = rows()[0].cells;
            expect(grid.columnFor(first.querySelector('[data-content]'))).toBe('name');
            expect(grid.columnFor(first.querySelector('[data-chevron]'))).toBe('name');
            expect(grid.columnFor(second)).toBe('formId');
        });

        it('replays properties assigned before custom-element upgrade', () => {
            const tag = 'ltc-test-data-treegrid-replay';
            grid = document.createElement(tag);
            grid.columns = COLUMNS;
            grid.sort = [{ column: 'formId', direction: 'descending' }];
            customElements.define(tag, class extends LatticeComponent.present(
                DataTreegridPresenter
            ) {});
            document.body.append(grid);
            grid.virtualize({ items: plugins.slice(0, 3) });
            expect(names()).toEqual(['Plugin 02', 'Plugin 01', 'Plugin 00']);
        });

        it('builds once across reconnects and keeps rendering', () => {
            mount();
            grid.virtualize({ items: plugins });
            grid.expand(plugins[0]);
            grid.remove();
            document.body.append(grid);
            expect(grid.querySelectorAll('table').length).toBe(1);
            expect(rows()[0].querySelectorAll('[data-chevron]').length).toBe(1);
            expect(names()[1]).toBe('Plugin 00 Group 00');
        });

        it('rereads column values on refresh', () => {
            mount();
            grid.virtualize({ items: plugins, expanded: plugin => plugin === plugins[0] });
            plugins[0].items[1].formId = 42;
            grid.refresh();
            expect(rowFor(plugins[0].items[1]).cells[1].textContent).toBe('42');
            expect(rowFor(plugins[0].items[1]).getAttribute('aria-level')).toBe('2');
        });
    });

    describe('expansion', () => {
        it('toggles a branch from its chevron without selecting it', () => {
            mount();
            grid.virtualize({ items: plugins });
            const expanded = record('ltc-expand');
            click(rowFor(plugins[1]).querySelector('[data-chevron]'));
            expect(grid.isExpanded(plugins[1])).toBeTrue();
            expect(names().slice(1, 5)).toEqual([
                'Plugin 01', 'Plugin 01 Group 00', 'Plugin 01 Group 01', 'Plugin 01 Group 02',
            ]);
            expect(expanded).toEqual([{ items: [plugins[1]], source: 'pointer' }]);
            expect(grid.selection).toEqual([]);
            expect(grid.activeItem).toBe(plugins[1]);
            expect(grid.querySelector('table').getAttribute('aria-rowcount')).toBe('34');
        });

        it('expands, enters, leaves, and collapses with the horizontal arrows', () => {
            mount();
            grid.virtualize({ items: plugins });
            grid.focus();
            press('ArrowRight');
            expect(grid.isExpanded(plugins[0])).toBeTrue();
            press('ArrowRight');
            expect(document.activeElement).toBe(rowFor(plugins[0].items[0]));
            expect(grid.selection).toEqual([]);
            press('ArrowLeft');
            expect(document.activeElement).toBe(rowFor(plugins[0]));
            press('ArrowLeft');
            expect(grid.isExpanded(plugins[0])).toBeFalse();
        });

        it('swaps the horizontal arrows in right-to-left treegrids', () => {
            mount('dir="rtl"');
            grid.virtualize({ items: plugins });
            grid.focus();
            press('ArrowLeft');
            expect(grid.isExpanded(plugins[0])).toBeTrue();
            press('ArrowRight');
            expect(grid.isExpanded(plugins[0])).toBeFalse();
        });

        it('deselects the rows a collapse hides and makes the branch active', () => {
            mount('selection-mode="multiple"');
            grid.virtualize({ items: plugins, expanded: plugin => plugin === plugins[0] });
            grid.select([plugins[0].items[1], plugins[1]]);
            const changes = record('ltc-selection-change');
            grid.select([plugins[1], plugins[0].items[1]]);
            grid.collapse(plugins[0]);
            expect(grid.selection).toEqual([plugins[1]]);
            expect(grid.activeItem).toBe(plugins[0]);
            expect(changes.at(-1)).toEqual({
                selection: [plugins[1]], active: plugins[0], source: 'api',
            });
        });

        it('expands ancestors to select a hidden item or scroll it into view', () => {
            mount();
            grid.virtualize({ items: plugins });
            const expanded = record('ltc-expand');
            const target = plugins[20].items[2].items[4];
            grid.select([target]);
            expect(grid.selection).toEqual([target]);
            expect(expanded).toEqual([
                { items: [plugins[20], plugins[20].items[2]], source: 'api' },
            ]);
            grid.scrollToItem(plugins[25].items[0].items[0], { align: 'start' });
            expect(grid.isExpanded(plugins[25].items[0])).toBeTrue();
            expect(rowFor(plugins[25].items[0].items[0])).toBeDefined();
        });

        it('loads children only when a branch first expands with hasChildren', () => {
            mount();
            const loaded = [];
            grid.virtualize({
                items: plugins,
                hasChildren: () => true,
                children: item => {
                    loaded.push(item);
                    return item.items;
                },
            });
            expect(loaded).toEqual([]);
            grid.expand(plugins[3]);
            expect(loaded).toEqual([plugins[3]]);
            expect(rowFor(plugins[3].items[0])).toBeDefined();
        });

        it('shows a spinner in the first cell while children load from a promise', async () => {
            mount();
            const load = deferred();
            grid.virtualize({ items: plugins.slice(0, 2), hasChildren: () => true, children: () => load.promise });
            click(rowFor(plugins[0]).querySelector('[data-chevron]'));
            expect(rowFor(plugins[0]).getAttribute('aria-busy')).toBe('true');
            expect(rowFor(plugins[0]).querySelector('[data-chevron]').getAttribute('name'))
                .toBe('spinner');
            load.resolve(plugins[0].items);
            await settle(load.promise);
            expect(names().slice(0, 3)).toEqual(['Plugin 00', 'Plugin 00 Group 00', 'Plugin 00 Group 01']);
            expect(grid.querySelector('table').getAttribute('aria-rowcount')).toBe('6');
        });

        it('fits the loading spinner where the chevron arrow sits', async () => {
            mount();
            const load = deferred();
            grid.virtualize({ items: plugins.slice(0, 2), hasChildren: () => true, children: () => load.promise });
            click(rowFor(plugins[0]).querySelector('[data-chevron]'));
            await new Promise(resolve => { setTimeout(resolve, 0); });
            const glyph = item => {
                const cell = rowFor(item).cells[0].getBoundingClientRect();
                const { left, top, width, height } = rowFor(item)
                    .querySelector('[data-chevron] > svg').getBoundingClientRect();
                return { width, x: left - cell.left + width / 2, y: top - cell.top + height / 2 };
            };
            const spinner = glyph(plugins[0]);
            const arrow = glyph(plugins[1]);
            expect(rowFor(plugins[0]).querySelector('[data-chevron] > svg.spinner')).not.toBeNull();
            expect(spinner.width).toBeCloseTo(arrow.width, 1);
            expect(spinner.x).toBeCloseTo(arrow.x, 1);
            expect(spinner.y).toBeCloseTo(arrow.y, 1);
        });

        it('expands and collapses every branch at once', () => {
            mount();
            grid.virtualize({ items: plugins.slice(0, 2) });
            const expanded = record('ltc-expand');
            const collapsed = record('ltc-collapse');
            grid.expandAll();
            expect(expanded[0].items.length).toBe(2 + 6);
            expect(grid.querySelector('table').getAttribute('aria-rowcount'))
                .toBe(String(2 * 34 + 1));
            grid.collapseAll();
            expect(collapsed[0].items.length).toBe(8);
            expect(names()).toEqual(['Plugin 00', 'Plugin 01']);
        });

        it('keeps expansion and selection by key across provisions', () => {
            mount();
            const key = item => item.name;
            grid.virtualize({ items: plugins, key });
            grid.expand(plugins[0]);
            grid.select([plugins[0].items[2]]);
            const copies = makePlugins(30);
            grid.virtualize({ items: copies, key });
            expect(grid.isExpanded(copies[0])).toBeTrue();
            expect(grid.selection).toEqual([copies[0].items[2].name]);
        });
    });

    describe('sorting', () => {
        it('sorts each branch among its siblings and keeps the hierarchy', () => {
            mount();
            grid.virtualize({ items: plugins.slice(0, 2), expanded: () => true });
            const changes = record('ltc-sort-change');
            grid.sort = [{ column: 'formId', direction: 'descending' }];
            const visible = names();
            expect(visible[0]).toBe('Plugin 01');
            expect(visible[1]).toBe('Plugin 01 Group 02');
            expect(visible[2]).toBe('Plugin 01 Group 02 Record 00');
            expect(visible[3]).toBe('Plugin 01 Group 02 Record 01');
            expect(rowFor(plugins[1].items[2]).getAttribute('aria-posinset')).toBe('1');
            expect(changes).toEqual([{ sort: grid.sort, source: 'api' }]);
        });

        it('keeps each branch in source order and orders equal runs locally', () => {
            mount();
            grid.columns = [COLUMNS[0], { ...COLUMNS[1], sortedBySource: true }];
            grid.sort = [
                { column: 'formId', direction: 'descending' },
                { column: 'name', direction: 'descending' },
            ];
            const group = plugins[0].items[0];
            group.items[3].formId = group.items[4].formId;
            grid.virtualize({ items: plugins.slice(0, 2), expanded: () => true });
            const visible = names();
            expect(visible.slice(0, 2)).toEqual(['Plugin 00', 'Plugin 00 Group 00']);
            expect(visible.slice(2, 7)).toEqual([
                'Plugin 00 Group 00 Record 00', 'Plugin 00 Group 00 Record 01',
                'Plugin 00 Group 00 Record 02', 'Plugin 00 Group 00 Record 04',
                'Plugin 00 Group 00 Record 03',
            ]);
        });

        it('sorts children loaded after the sort was set', () => {
            mount();
            grid.sort = [{ column: 'formId', direction: 'ascending' }];
            grid.virtualize({ items: plugins.slice(0, 1), hasChildren: () => true });
            grid.expand(plugins[0]);
            grid.expand(plugins[0].items[0]);
            expect(names()[2]).toBe('Plugin 00 Group 00 Record 09');
        });
    });

    describe('selection', () => {
        it('selects visible ranges with Shift and all visible rows with Ctrl+A', () => {
            mount('selection-mode="multiple"');
            grid.virtualize({ items: plugins.slice(0, 3), expanded: p => p === plugins[0] });
            click(rowFor(plugins[0]));
            click(rowFor(plugins[0].items[1]), { shiftKey: true });
            expect(grid.selection).toEqual([
                plugins[0], plugins[0].items[0], plugins[0].items[1],
            ]);
            grid.focus();
            press('a', { ctrlKey: true });
            expect(grid.selection.length).toBe(6);
        });

        it('selects the next visible row whose first column starts with a typed key', () => {
            mount();
            grid.virtualize({ items: plugins });
            click(rowFor(plugins[0]));
            grid.focus();
            press('p');
            expect(grid.selection).toEqual([plugins[1]]);
        });

        it('moves and selects with the vertical arrows across levels', () => {
            mount();
            grid.virtualize({ items: plugins, expanded: p => p === plugins[0] });
            click(rowFor(plugins[0]));
            grid.focus();
            press('ArrowDown');
            expect(grid.selection).toEqual([plugins[0].items[0]]);
            press('End');
            expect(grid.activeItem).toBe(plugins[29]);
        });
    });
});
