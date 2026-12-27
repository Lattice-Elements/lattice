import { writeAttribute } from '../../core/shared.js';

const PRIORITY_SELECTOR = '[data-sort-priority]';

function createSortIndicator(document) {
    const indicator = document.createElement('span');
    indicator.setAttribute('data-sort-indicator', '');
    indicator.setAttribute('aria-hidden', 'true');
    const icon = document.createElement('ltc-icon');
    icon.setAttribute('library', 'core');
    icon.setAttribute('name', 'arrow-up');
    const priority = document.createElement('span');
    priority.setAttribute('data-sort-priority', '');
    indicator.append(icon, priority);
    return indicator;
}

function createLabel(document, column) {
    const label = document.createElement('span');
    label.setAttribute('data-label', '');
    column.renderHeader(label);
    return label;
}

function createSortButton(document, column) {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(createLabel(document, column), createSortIndicator(document));
    return button;
}

function createResizeHandle(document) {
    const handle = document.createElement('span');
    handle.setAttribute('data-resize-handle', '');
    handle.setAttribute('aria-hidden', 'true');
    return handle;
}

function createHeaderCell(document, column) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.setAttribute('data-column', column.id);
    writeAttribute(cell, 'title', column.title);
    cell.append(createSortButton(document, column), createResizeHandle(document));
    return cell;
}

function createColumn(document, column, widths) {
    const col = document.createElement('col');
    const width = widths.get(column.id);
    col.style.width = width ? `${width}px` : column.width;
    return col;
}

export function renderHeader({ colgroup, headerRow }, columns, widths) {
    const document = colgroup.ownerDocument;
    const cols = columns.map(column => createColumn(document, column, widths));
    const cells = columns.map(column => createHeaderCell(document, column));
    colgroup.replaceChildren(...cols);
    headerRow.replaceChildren(...cells);
}

function updateHeaderCell(cell, specs, priority) {
    const entry = specs[priority]?.entry;
    writeAttribute(cell, 'data-sort', entry?.direction ?? null);
    writeAttribute(cell, 'aria-sort', priority === 0 ? entry.direction : null);
    const label = specs.length > 1 && entry ? String(priority + 1) : '';
    cell.querySelector(PRIORITY_SELECTOR).textContent = label;
}

export function renderSortState(headerRow, specs) {
    const priorities = new Map(specs.map(({ column }, index) => [column.id, index]));
    for (const cell of headerRow.cells)
        updateHeaderCell(cell, specs, priorities.get(cell.getAttribute('data-column')));
}
