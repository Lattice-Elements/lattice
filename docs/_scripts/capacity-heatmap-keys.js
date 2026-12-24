import { showTooltip } from './capacity-tooltip.js';

const DIRECTIONS = {
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
};

export function handleHeatmapKeys(event, buttons) {
    const direction = DIRECTIONS[event.key];
    if (!direction) return;
    event.preventDefault();
    const next = findNeighbor(event.currentTarget, direction, buttons);
    if (next) focusCell(next, buttons);
}

function findNeighbor(current, [rowStep, columnStep], buttons) {
    const bounds = gridBounds(buttons);
    let row = Number(current.dataset.row) + rowStep;
    let column = Number(current.dataset.column) + columnStep;
    while (withinBounds(row, column, bounds)) {
        const next = buttonAt(buttons, row, column);
        if (next) return next;
        row += rowStep;
        column += columnStep;
    }
    return null;
}

function gridBounds(buttons) {
    return {
        rows: Math.max(...buttons.map((button) => Number(button.dataset.row))),
        columns: Math.max(...buttons.map((button) => Number(button.dataset.column))),
    };
}

function withinBounds(row, column, bounds) {
    return row >= 0 && column >= 0 && row <= bounds.rows && column <= bounds.columns;
}

function buttonAt(buttons, row, column) {
    return buttons.find((button) =>
        Number(button.dataset.row) === row && Number(button.dataset.column) === column);
}

function focusCell(next, buttons) {
    for (const button of buttons) button.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
    setTimeout(() => {
        if (document.activeElement === next) showTooltip(next);
    });
}
