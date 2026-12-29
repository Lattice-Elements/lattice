import '../../src/all.js';
import LatticeComponent from '../../src/core/LatticeComponent.js';
import DataTablePresenter from '../../src/components/data-table/DataTablePresenter.js';

const COLUMNS = [
    { label: 'Card Name', data: card => card.name },
    { id: 'cost', label: 'Cost', data: card => card.cost },
];

function makeCards(count) {
    return Array.from({ length: count }, (_, index) => ({
        name: `Card ${String(index).padStart(4, '0')}`,
        cost: index % 7,
    }));
}

function nextScroll(table) {
    return new Promise(resolve => {
        table.addEventListener('scroll', resolve, { once: true });
    });
}

describe('ltc-data-table', () => {
    let table;
    let cards;

    function mount(attributes = '') {
        const container = document.createElement('div');
        container.innerHTML = `<ltc-data-table aria-label="Cards" ${attributes}></ltc-data-table>`;
        table = container.firstElementChild;
        table.style.height = '240px';
        table.style.width = '400px';
        document.body.append(table);
        table.columns = COLUMNS;
        return table;
    }

    function rows() {
        return [...table.querySelectorAll('tbody > tr:not([data-spacer])')];
    }

    function rowFor(card) {
        return rows().find(row => row.cells[0].textContent === card.name);
    }

    function headers() {
        return [...table.querySelectorAll('thead th')];
    }

    function click(target, init = {}) {
        target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...init }));
    }

    function press(key, init = {}) {
        const target = document.activeElement;
        const event = new KeyboardEvent('keydown', {
            key, bubbles: true, cancelable: true, ...init,
        });
        target.dispatchEvent(event);
        return event;
    }

    function record(type) {
        const details = [];
        table.addEventListener(type, event => details.push(event.detail));
        return details;
    }

    beforeEach(() => {
        cards = makeCards(1000);
    });

    afterEach(() => table?.remove());

    describe('rendering', () => {
        it('renders a native grid with a header row and labeled columns', () => {
            mount();
            table.virtualize({ items: cards });
            const grid = table.querySelector('table');
            expect(grid.getAttribute('role')).toBe('grid');
            expect(grid.getAttribute('aria-label')).toBe('Cards');
            expect(grid.getAttribute('aria-rowcount')).toBe('1001');
            expect(headers().map(cell => cell.textContent)).toEqual(['Card Name', 'Cost']);
            expect(headers().map(cell => cell.dataset.column)).toEqual(['cardName', 'cost']);
        });

        it('renders only the rows near the visible area when virtualized', () => {
            mount();
            table.virtualize({ items: cards });
            const rendered = rows();
            expect(rendered.length).toBeGreaterThan(5);
            expect(rendered.length).toBeLessThan(40);
            expect(rendered[0].cells[0].textContent).toBe('Card 0000');
            expect(rendered[0].getAttribute('aria-rowindex')).toBe('2');
            const rowHeight = rendered[0].getBoundingClientRect().height;
            expect(table.scrollHeight).toBeGreaterThan(rowHeight * 999);
        });

        it('renders every row when provisioned', () => {
            mount();
            table.provision({ items: cards.slice(0, 200) });
            expect(rows().length).toBe(200);
        });

        it('reuses row elements as the table scrolls', async () => {
            mount();
            table.virtualize({ items: cards });
            const before = rows();
            const scrolled = nextScroll(table);
            table.scrollTop = table.scrollHeight / 2;
            await scrolled;
            const after = rows();
            expect(before.every(row => row.isConnected)).toBeTrue();
            expect(after.length).toBeLessThan(50);
            const indexOf = row => Number(row.getAttribute('aria-rowindex')) - 2;
            const scrolledRows = after.filter(row => indexOf(row) > 100);
            expect(scrolledRows.length).toBeGreaterThan(5);
            for (const row of after)
                expect(row.cells[0].textContent).toBe(cards[indexOf(row)].name);
        });

        it('uses the given row height instead of measuring', () => {
            mount();
            const style = document.createElement('style');
            style.textContent = '.sized-rows tbody > tr:not([data-spacer]) { height: 50px; }';
            document.head.append(style);
            table.classList.add('sized-rows');
            table.virtualize({ items: cards, itemSize: 50 });
            const header = table.querySelector('thead').offsetHeight;
            expect(table.scrollHeight).toBeCloseTo(header + 50 * 1000, -1);
            style.remove();
        });

        it('formats values, reads a property by default, and fills cells from renderCell', () => {
            mount();
            table.columns = [
                { id: 'name', label: 'Name', title: 'Card name' },
                { id: 'cost', label: 'Cost', format: value => `${value} mana` },
                { id: 'marker', label: 'Marker', renderCell: (cell, card) => {
                    cell.replaceChildren(Object.assign(document.createElement('b'), {
                        textContent: card.name[0],
                    }));
                } },
            ];
            table.virtualize({ items: cards });
            const [first] = rows();
            expect(first.cells[0].textContent).toBe('Card 0000');
            expect(first.cells[1].textContent).toBe('0 mana');
            expect(first.cells[2].querySelector('b').textContent).toBe('C');
            expect(headers()[0].title).toBe('Card name');
        });

        it('passes each rendered row and item to the render hook', () => {
            mount();
            table.virtualize({
                items: cards,
                render(row, card) {
                    row.dataset.tone = card.cost === 0 ? 'free' : 'paid';
                },
            });
            expect(rows()[0].dataset.tone).toBe('free');
            expect(rows()[1].dataset.tone).toBe('paid');
        });

        it('applies a sort, columns, and provision set before it is connected', () => {
            table = document.createElement('ltc-data-table');
            table.columns = COLUMNS;
            table.sort = [{ column: 'cardName', direction: 'descending' }];
            table.virtualize({ items: cards });
            table.style.height = '240px';
            document.body.append(table);
            expect(rows()[0].cells[0].textContent).toBe('Card 0999');
        });

        it('replays properties assigned before custom-element upgrade', () => {
            const tag = 'ltc-test-data-table-replay';
            table = document.createElement(tag);
            table.columns = COLUMNS;
            table.sort = [{ column: 'cost', direction: 'ascending' }];
            customElements.define(tag, class extends LatticeComponent.present(
                DataTablePresenter
            ) {});
            document.body.append(table);
            table.virtualize({ items: cards });
            expect(headers().length).toBe(2);
            expect(headers()[1].getAttribute('aria-sort')).toBe('ascending');
        });

        it('builds once across reconnects and keeps rendering', () => {
            mount();
            table.virtualize({ items: cards });
            table.remove();
            document.body.append(table);
            expect(table.querySelectorAll('table').length).toBe(1);
            expect(table.querySelectorAll('thead th').length).toBe(2);
            expect(rows()[0].cells[0].textContent).toBe('Card 0000');
        });

        it('places footer content after the table', () => {
            const container = document.createElement('div');
            container.innerHTML = `<ltc-data-table>
                <button data-slot="footer">Add a card</button>
            </ltc-data-table>`;
            table = container.firstElementChild;
            document.body.append(table);
            expect(table.firstElementChild.localName).toBe('table');
            expect(table.lastElementChild.textContent).toBe('Add a card');
        });

        it('fills header labels from renderHeader inside the sort button', () => {
            mount();
            table.columns = [COLUMNS[0], {
                ...COLUMNS[1],
                renderHeader(label) {
                    label.innerHTML = '<ltc-icon library="core" name="check"></ltc-icon> Cost';
                },
            }];
            table.virtualize({ items: cards.slice(0, 5) });
            const button = headers()[1].querySelector('button');
            expect(button.querySelector('[data-label] > ltc-icon')).not.toBeNull();
            expect(button.textContent.trim()).toBe('Cost');
            expect(headers()[0].querySelector('[data-label]').textContent).toBe('Card Name');
            click(button, { detail: 1 });
            expect(table.sort).toEqual([{ column: 'cost', direction: 'ascending' }]);
        });

        it('rebuilds rows when the columns change', () => {
            mount();
            table.virtualize({ items: cards });
            table.columns = [...COLUMNS, { id: 'name', label: 'Again' }];
            expect(rows()[0].cells.length).toBe(3);
            expect(rows()[0].cells[2].textContent).toBe('Card 0000');
        });

        it('rereads column values on refresh, keeping the row order until the next sort', () => {
            mount();
            table.sort = [{ column: 'cardName', direction: 'ascending' }];
            table.virtualize({ items: cards.slice(0, 20) });
            cards[0].name = 'Zed';
            table.refresh();
            expect(rows()[0].cells[0].textContent).toBe('Zed');
            table.sort = [{ column: 'cardName', direction: 'descending' }];
            expect(rows()[0].cells[0].textContent).toBe('Zed');
        });
    });

    describe('sorting', () => {
        it('sorts ascending, then descending, then not at all as a header is clicked', () => {
            mount();
            const changes = record('ltc-sort-change');
            table.virtualize({ items: cards.slice(0, 20) });
            const button = () => headers()[1].querySelector('button');

            click(button(), { detail: 1 });
            expect(table.sort).toEqual([{ column: 'cost', direction: 'ascending' }]);
            expect(headers()[1].getAttribute('aria-sort')).toBe('ascending');
            expect(rows()[1].cells[1].textContent).toBe('0');

            click(button(), { detail: 1 });
            expect(table.sort).toEqual([{ column: 'cost', direction: 'descending' }]);
            expect(rows()[0].cells[1].textContent).toBe('6');

            click(button(), { detail: 1 });
            expect(table.sort).toEqual([]);
            expect(headers()[1].hasAttribute('aria-sort')).toBeFalse();
            expect(rows()[0].cells[0].textContent).toBe('Card 0000');
            expect(changes.map(change => change.source)).toEqual(['pointer', 'pointer', 'pointer']);
        });

        it('adds a column first with Shift and last with Ctrl, showing priorities', () => {
            mount();
            table.virtualize({ items: cards.slice(0, 20) });
            const [name, cost] = headers().map(cell => cell.querySelector('button'));
            click(cost);
            click(name, { shiftKey: true });
            expect(table.sort.map(entry => entry.column)).toEqual(['cardName', 'cost']);
            expect(headers()[0].getAttribute('aria-sort')).toBe('ascending');
            expect(headers()[1].hasAttribute('aria-sort')).toBeFalse();
            expect(headers()[1].querySelector('[data-sort-priority]').textContent).toBe('2');

            table.sort = [{ column: 'cost', direction: 'ascending' }];
            click(name, { ctrlKey: true });
            expect(table.sort.map(entry => entry.column)).toEqual(['cost', 'cardName']);
            expect(rows()[0].cells[0].textContent).toBe('Card 0000');
            expect(rows()[1].cells[0].textContent).toBe('Card 0007');
        });

        it('sorts by multiple columns and passes item and value records to compare', () => {
            mount();
            const compare = jasmine.createSpy('compare').and.callFake(
                (a, b) => b.value - a.value
            );
            table.columns = [COLUMNS[0], { ...COLUMNS[1], compare }];
            table.sort = [{ column: 'cost', direction: 'ascending' }];
            table.virtualize({ items: cards.slice(0, 14) });
            const [a] = compare.calls.first().args;
            expect(Object.keys(a)).toEqual(['item', 'value']);
            expect(a.value).toBe(a.item.cost);
            expect(rows()[0].cells[1].textContent).toBe('6');
        });

        it('sorts strings naturally, numbers numerically, and empty values first', () => {
            mount();
            table.columns = [{ id: 'name', label: 'Name' }];
            table.sort = [{ column: 'name', direction: 'ascending' }];
            table.virtualize({ items: [{ name: 'Card 10' }, { name: null }, { name: 'Card 9' }] });
            expect(rows().map(row => row.cells[0].textContent)).toEqual(['', 'Card 9', 'Card 10']);
        });

        it('keeps the provided order for a column sorted by source', () => {
            mount();
            const changes = record('ltc-sort-change');
            table.columns = [COLUMNS[0], { ...COLUMNS[1], sortedBySource: true }];
            const items = cards.slice(0, 5).reverse();
            table.virtualize({ items });
            click(headers()[1].querySelector('button'), { detail: 1 });
            expect(headers()[1].getAttribute('aria-sort')).toBe('ascending');
            expect(rows()[0].cells[0].textContent).toBe('Card 0004');
            expect(changes).toEqual([{ sort: table.sort, source: 'pointer' }]);
        });

        it('orders runs of equal source values by the local columns after them', () => {
            mount();
            table.columns = [COLUMNS[0], { ...COLUMNS[1], sortedBySource: true }];
            table.sort = [
                { column: 'cost', direction: 'ascending' },
                { column: 'cardName', direction: 'descending' },
            ];
            const items = [
                { name: 'B', cost: 3 }, { name: 'A', cost: 3 }, { name: 'C', cost: 3 },
                { name: 'Z', cost: 1 }, { name: 'Y', cost: 1 }, { name: 'D', cost: 3 },
            ];
            table.virtualize({ items });
            expect(rows().map(row => row.cells[0].textContent))
                .toEqual(['C', 'B', 'A', 'Z', 'Y', 'D']);
        });

        it('ignores local sort entries placed before a column sorted by source', () => {
            mount();
            table.columns = [COLUMNS[0], { ...COLUMNS[1], sortedBySource: true }];
            table.sort = [
                { column: 'cardName', direction: 'descending' },
                { column: 'cost', direction: 'ascending' },
            ];
            table.virtualize({ items: cards.slice(0, 5) });
            expect(rows()[0].cells[0].textContent).toBe('Card 0000');
            expect(headers()[0].hasAttribute('data-sort')).toBeFalse();
            expect(headers()[1].getAttribute('aria-sort')).toBe('ascending');
        });

        it('keeps columns sorted by source first when headers are clicked', () => {
            mount();
            table.columns = [COLUMNS[0], { ...COLUMNS[1], sortedBySource: true }];
            table.virtualize({ items: cards.slice(0, 5) });
            const [name, cost] = headers().map(cell => cell.querySelector('button'));
            const columns = () => table.sort.map(entry => entry.column);
            const startFrom = column => { table.sort = [{ column, direction: 'ascending' }]; };
            startFrom('cardName');
            click(cost, { ctrlKey: true });
            expect(columns()).toEqual(['cost']);
            startFrom('cost');
            click(name, { ctrlKey: true });
            expect(columns()).toEqual(['cost', 'cardName']);
            startFrom('cardName');
            click(cost, { shiftKey: true });
            expect(columns()).toEqual(['cost', 'cardName']);
            startFrom('cost');
            click(name, { shiftKey: true });
            expect(columns()).toEqual(['cardName']);
        });

        it('reports API sort changes and ignores entries for unknown columns', () => {
            mount();
            const changes = record('ltc-sort-change');
            table.virtualize({ items: cards.slice(0, 5) });
            table.sort = [{ column: 'missing', direction: 'ascending' }];
            expect(changes).toEqual([{ sort: table.sort, source: 'api' }]);
            expect(rows()[0].cells[0].textContent).toBe('Card 0000');
        });
    });

    describe('selection', () => {
        it('selects a clicked row and reports items with the default key', () => {
            mount();
            const changes = record('ltc-selection-change');
            table.virtualize({ items: cards });
            click(rowFor(cards[2]));
            expect(table.selection).toEqual([cards[2]]);
            expect(table.selectedItems).toEqual([cards[2]]);
            expect(table.activeItem).toBe(cards[2]);
            expect(changes).toEqual([{ selection: [cards[2]], active: cards[2], source: 'pointer' }]);
            expect(rowFor(cards[2]).getAttribute('aria-selected')).toBe('true');
            expect(rowFor(cards[2]).hasAttribute('data-active')).toBeTrue();
            expect(rowFor(cards[2]).tabIndex).toBe(0);
            expect(rowFor(cards[0]).tabIndex).toBe(-1);
        });

        it('toggles with Ctrl and selects ranges from a fixed anchor with Shift', () => {
            mount('selection-mode="multiple"');
            table.virtualize({ items: cards });
            expect(table.querySelector('table').getAttribute('aria-multiselectable')).toBe('true');
            click(rowFor(cards[1]));
            click(rowFor(cards[3]), { ctrlKey: true });
            expect(table.selection).toEqual([cards[1], cards[3]]);
            click(rowFor(cards[3]), { ctrlKey: true });
            expect(table.selection).toEqual([cards[1]]);

            click(rowFor(cards[1]));
            click(rowFor(cards[4]), { shiftKey: true });
            expect(table.selection).toEqual(cards.slice(1, 5));
            click(rowFor(cards[2]), { shiftKey: true });
            expect(table.selection).toEqual(cards.slice(1, 3));
            click(rowFor(cards[6]), { ctrlKey: true });
            click(rowFor(cards[8]), { ctrlKey: true, shiftKey: true });
            expect(table.selection).toEqual([...cards.slice(1, 3), ...cards.slice(6, 9)]);
            expect(table.activeItem).toBe(cards[8]);
        });

        it('selects one row at a time in single mode and none in none mode', () => {
            mount();
            table.virtualize({ items: cards });
            click(rowFor(cards[1]));
            click(rowFor(cards[3]), { ctrlKey: true });
            expect(table.selection).toEqual([cards[3]]);

            table.selectionMode = 'none';
            expect(rowFor(cards[3]).hasAttribute('aria-selected')).toBeFalse();
            click(rowFor(cards[5]));
            expect(table.activeItem).toBe(cards[5]);
        });

        it('follows items through sorting by key', () => {
            mount();
            table.virtualize({ items: cards.slice(0, 20), key: card => card.name });
            click(rowFor(cards[3]));
            expect(table.selection).toEqual(['Card 0003']);
            table.sort = [{ column: 'cardName', direction: 'descending' }];
            expect(table.activeItem).toBe(cards[3]);
            expect(rowFor(cards[3]).getAttribute('aria-selected')).toBe('true');
            expect(rowFor(cards[3]).tabIndex).toBe(0);
        });

        it('selects the row under a context menu unless it is already selected', () => {
            mount('selection-mode="multiple"');
            table.virtualize({ items: cards });
            click(rowFor(cards[1]));
            click(rowFor(cards[2]), { ctrlKey: true });
            rowFor(cards[2]).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
            expect(table.selection).toEqual([cards[1], cards[2]]);
            rowFor(cards[5]).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
            expect(table.selection).toEqual([cards[5]]);
        });

        it('selects items and moves the active row through methods', () => {
            mount('selection-mode="multiple"');
            const changes = record('ltc-selection-change');
            table.virtualize({ items: cards });
            table.select([cards[10], cards[12]]);
            expect(table.selection).toEqual([cards[10], cards[12]]);
            expect(table.activeItem).toBe(cards[12]);
            table.moveActive(1);
            expect(table.selection).toEqual([cards[13]]);
            table.moveActive(-2, { extend: true, source: 'keyboard' });
            expect(table.selection).toEqual([cards[11], cards[12], cards[13]]);
            expect(changes.map(change => change.source)).toEqual(['api', 'api', 'keyboard']);
            table.moveActive(5000);
            expect(table.activeItem).toBe(cards[999]);
            expect(rowFor(cards[999])).toBeDefined();
        });

        it('maps nodes in header and body cells to column ids', () => {
            mount();
            table.columns = [COLUMNS[0], {
                ...COLUMNS[1],
                renderCell(cell, card) {
                    cell.innerHTML = `<b>${card.cost}</b>`;
                },
            }];
            table.virtualize({ items: cards });
            const [name, cost] = rows()[0].cells;
            expect(table.columnFor(name.firstChild)).toBe('cardName');
            expect(table.columnFor(cost.querySelector('b').firstChild)).toBe('cost');
            expect(table.columnFor(headers()[1].querySelector('button'))).toBe('cost');
            expect(table.columnFor(rows()[0])).toBeNull();
            expect(table.columnFor(table.querySelector('[data-spacer] > td'))).toBeNull();
            expect(table.columnFor(document.body)).toBeNull();
        });

        it('maps nodes to items and scrolls items into view', () => {
            mount();
            table.virtualize({ items: cards });
            expect(table.itemFor(rowFor(cards[1]).cells[1])).toBe(cards[1]);
            expect(table.itemFor(table.querySelector('thead th'))).toBeNull();
            table.scrollToItem(cards[600]);
            expect(rowFor(cards[600])).toBeDefined();
            const row = rowFor(cards[600]).getBoundingClientRect();
            const header = table.querySelector('thead').getBoundingClientRect();
            expect(row.top).toBeGreaterThanOrEqual(header.bottom - 1);
            expect(row.bottom).toBeLessThanOrEqual(table.getBoundingClientRect().bottom + 1);
        });
    });

    describe('keyboard', () => {
        it('moves and selects with the arrows, and extends with Shift', () => {
            mount('selection-mode="multiple"');
            table.virtualize({ items: cards });
            table.focus();
            expect(document.activeElement).toBe(rowFor(cards[0]));
            press('ArrowDown');
            expect(table.selection).toEqual([cards[1]]);
            expect(document.activeElement).toBe(rowFor(cards[1]));
            press('ArrowDown', { shiftKey: true });
            press('ArrowDown', { shiftKey: true });
            expect(table.selection).toEqual(cards.slice(1, 4));
            press('ArrowUp');
            expect(table.selection).toEqual([cards[2]]);
        });

        it('moves without selecting with Ctrl, toggles with Space, and selects all', () => {
            mount('selection-mode="multiple"');
            const changes = record('ltc-selection-change');
            table.virtualize({ items: cards });
            table.focus();
            press('ArrowDown');
            press('ArrowDown', { ctrlKey: true });
            press('ArrowDown', { ctrlKey: true });
            expect(table.selection).toEqual([cards[1]]);
            expect(table.activeItem).toBe(cards[3]);
            const space = press(' ');
            expect(space.defaultPrevented).toBeTrue();
            expect(table.selection).toEqual([cards[1], cards[3]]);
            press('a', { ctrlKey: true });
            expect(table.selection.length).toBe(1000);
            expect(changes.at(-1).source).toBe('keyboard');
        });

        it('jumps to the ends and by pages, rendering the focused row', () => {
            mount();
            table.virtualize({ items: cards });
            table.focus();
            press('End');
            expect(table.activeItem).toBe(cards[999]);
            expect(document.activeElement).toBe(rowFor(cards[999]));
            press('Home');
            expect(document.activeElement).toBe(rowFor(cards[0]));
            press('PageDown');
            const position = cards.indexOf(table.activeItem);
            expect(position).toBeGreaterThan(3);
            expect(document.activeElement).toBe(rowFor(cards[position]));
        });

        it('selects the next row whose first column starts with typed characters', () => {
            mount();
            table.virtualize({ items: cards.slice(0, 30) });
            table.focus();
            press('c');
            expect(table.activeItem).toBe(cards[0]);
            press('c');
            expect(table.selection).toEqual([cards[1]]);
        });

        it('matches typed characters against the column marked typeahead', () => {
            mount();
            table.columns = [COLUMNS[0], { ...COLUMNS[1], typeahead: true, format: v => `x${v}` }];
            table.virtualize({ items: cards.slice(0, 30) });
            table.focus();
            press('x');
            press('5');
            expect(table.activeItem).toBe(cards[5]);
            expect(document.activeElement).toBe(rowFor(cards[5]));
        });

        it('keeps the focused row rendered and focused while the table scrolls away', async () => {
            mount();
            table.virtualize({ items: cards });
            table.focus();
            press('ArrowDown');
            const focused = document.activeElement;
            const scrolled = nextScroll(table);
            table.scrollTop = table.scrollHeight - table.clientHeight;
            await scrolled;
            expect(document.activeElement).toBe(focused);
            expect(focused.isConnected).toBeTrue();
            expect(focused.cells[0].textContent).toBe(cards[1].name);
            press('ArrowDown');
            expect(table.activeItem).toBe(cards[2]);
            expect(document.activeElement.cells[0].textContent).toBe(cards[2].name);
        });

        it('ignores keys from content inside a row', () => {
            mount();
            table.columns = [{ id: 'name', label: 'Name', renderCell: cell => {
                cell.replaceChildren(document.createElement('input'));
            } }];
            table.virtualize({ items: cards });
            const input = rows()[0].querySelector('input');
            input.focus();
            expect(press('ArrowDown').defaultPrevented).toBeFalse();
            expect(table.activeItem).toBeNull();
        });
    });

    describe('new provisions', () => {
        it('keeps the selection of surviving items without reporting a change', () => {
            mount('selection-mode="multiple"');
            table.virtualize({ items: cards });
            table.select([cards[2], cards[5]]);
            const changes = record('ltc-selection-change');
            table.virtualize({ items: [...cards] });
            expect(table.selection).toEqual([cards[2], cards[5]]);
            expect(changes).toEqual([]);
        });

        it('selects the nearest earlier survivor when the active item is removed', () => {
            mount();
            table.virtualize({ items: cards });
            table.select([cards[5]]);
            const changes = record('ltc-selection-change');
            table.virtualize({ items: cards.filter(card => card !== cards[5]) });
            expect(table.selection).toEqual([cards[4]]);
            expect(changes).toEqual([{ selection: [cards[4]], active: cards[4], source: 'api' }]);
        });

        it('moves the active row to the nearest selected survivor', () => {
            mount('selection-mode="multiple"');
            table.virtualize({ items: cards });
            table.select([cards[2], cards[8], cards[5]]);
            table.virtualize({ items: cards.filter(card => card !== cards[5]) });
            expect(table.selection).toEqual([cards[2], cards[8]]);
            expect(table.activeItem).toBe(cards[2]);
        });

        it('selects the last added item with select-added', () => {
            mount('select-added');
            table.virtualize({ items: cards });
            table.select([cards[3]]);
            const added = { name: 'Card new', cost: 1 };
            table.virtualize({ items: [...cards, added] });
            expect(table.selection).toEqual([added]);
            expect(table.activeItem).toBe(added);
        });

        it('keeps the scroll position', async () => {
            mount();
            table.virtualize({ items: cards });
            const scrolled = nextScroll(table);
            table.scrollTop = 4000;
            await scrolled;
            table.virtualize({ items: [...cards] });
            expect(table.scrollTop).toBe(4000);
        });
    });

    it('emits ltc-column-resize when a column is dragged wider', () => {
        mount();
        table.virtualize({ items: cards });
        const resizes = record('ltc-column-resize');
        const handle = headers()[0].querySelector('[data-resize-handle]');
        const start = headers()[0].getBoundingClientRect().right;
        const pointer = (type, clientX) => handle.dispatchEvent(new PointerEvent(type, {
            bubbles: true, cancelable: true, pointerId: 1, button: 0, clientX,
        }));
        pointer('pointerdown', start);
        pointer('pointermove', start + 30);
        pointer('pointerup', start + 30);
        expect(resizes.length).toBe(1);
        expect(resizes[0].column).toBe('cardName');
        expect(table.querySelector('col').style.width).toBe(`${resizes[0].width}px`);
        expect(headers()[1].querySelector('button')).toBeDefined();
    });
});
