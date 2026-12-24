const RESET_MS = 500;

export default class Typeahead {
    static accepts(event) {
        const modified = event.ctrlKey || event.metaKey || event.altKey;
        return event.key.length === 1 && !modified;
    }

    #query = '';
    #typedAt = 0;

    match(key, items) {
        this.extend(key);
        return items.find(item => this.matches(item)) ?? null;
    }

    extend(key) {
        const now = performance.now();
        if (now - this.#typedAt > RESET_MS) this.#query = '';
        this.#typedAt = now;
        this.#query += key.toLowerCase();
    }

    matches(item) {
        return item.getTextLabel().toLowerCase().startsWith(this.#query);
    }
}
