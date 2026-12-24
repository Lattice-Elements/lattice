export default function lookup(table, key, fallback = null) {
    return Object.hasOwn(table, key) ? table[key] : fallback;
}
