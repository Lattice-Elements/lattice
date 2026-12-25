const RESET_MS = 500;
const REPEATED_CHARACTER = /^(.)\1+$/u;

export default class Typeahead {
    static accepts(event) {
        const modified = event.ctrlKey || event.metaKey || event.altKey;
        return event.key.length === 1 && !modified;
    }

    #typed = '';
    #typedAt = 0;

    match(key, items, current) {
        this.extend(key);
        const query = this.query;
        const offset = query.length === 1 ? 1 : 0;
        const start = Math.max(0, items.indexOf(current) + offset);
        const ordered = [...items.slice(start), ...items.slice(0, start)];
        return ordered.find(item => this.matches(item, query)) ?? null;
    }

    extend(key) {
        const now = performance.now();
        if (now - this.#typedAt > RESET_MS) this.#typed = '';
        this.#typedAt = now;
        this.#typed += key.toLowerCase();
    }

    get query() {
        return REPEATED_CHARACTER.test(this.#typed) ? this.#typed[0] : this.#typed;
    }

    matches(item, query) {
        return item.getTextLabel().toLowerCase().startsWith(query);
    }
}
