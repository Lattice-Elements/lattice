const WORD_SEPARATOR = /[^\p{L}\p{N}]+/u;
const collator = new Intl.Collator(undefined, { numeric: true });

function capitalized(word) {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function columnIdFor(label) {
    const words = String(label ?? '').split(WORD_SEPARATOR).filter(Boolean);
    const [first = '', ...rest] = words;
    return first.toLowerCase() + rest.map(capitalized).join('');
}

function bothNumbers(a, b) {
    return typeof a === 'number' && typeof b === 'number';
}

export function compareValues(a, b) {
    if (a == null) return b == null ? 0 : -1;
    if (b == null) return 1;
    if (bothNumbers(a, b)) return a - b;
    return collator.compare(String(a), String(b));
}

function compareRecords(a, b) {
    return compareValues(a.value, b.value);
}

export default class TableColumn {
    constructor(definition) {
        this.definition = definition;
        this.id = definition.id ?? columnIdFor(definition.label);
        this.compare = definition.compare ?? compareRecords;
    }

    get label() {
        return this.definition.label ?? '';
    }

    get title() {
        return this.definition.title ?? null;
    }

    get sortedBySource() {
        return Boolean(this.definition.sortedBySource);
    }

    get typeahead() {
        return Boolean(this.definition.typeahead);
    }

    get width() {
        return this.definition.width ?? '';
    }

    dataOf(item) {
        const { data } = this.definition;
        return data ? data(item) : item?.[this.id];
    }

    textOf(value) {
        const { format } = this.definition;
        if (format) return String(format(value));
        return value == null ? '' : String(value);
    }

    renderHeader(label) {
        const { renderHeader } = this.definition;
        if (renderHeader) return renderHeader(label);
        label.textContent = this.label;
    }

    renderCell(cell, item, value) {
        const { renderCell } = this.definition;
        if (renderCell) return renderCell(cell, item);
        cell.textContent = this.textOf(value);
    }
}
