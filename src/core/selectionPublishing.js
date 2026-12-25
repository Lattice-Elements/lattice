const SCOPE_SELECTOR = '[ltc-scope]';
const KEY_SEPARATOR = /\s+/;

function scopeOf(element) {
    return element.parentElement?.closest(SCOPE_SELECTOR) ?? element.getRootNode();
}

function scopedMatches(element, selector) {
    const scope = scopeOf(element);
    return [...scope.querySelectorAll(selector)]
        .filter(match => scopeOf(match) === scope);
}

function keySelector(attribute, operator, key) {
    return `[${attribute}${operator}"${CSS.escape(key)}"]`;
}

function subscribedKeys(subscriber) {
    const keys = subscriber.getAttribute('subscribe') ?? '';
    return keys.split(KEY_SEPARATOR).filter(Boolean);
}

export function subscribersOf(publisher) {
    const key = publisher.getAttribute('publish');
    if (!key) return [];
    return scopedMatches(publisher, keySelector('subscribe', '~=', key));
}

export function publishSelection(
    publisher,
    selection,
    subscribers = subscribersOf(publisher)
) {
    for (const subscriber of subscribers)
        subscriber.onSelectionChange?.(selection, publisher);
}

export function publishRemoval(
    publisher,
    values,
    subscribers = subscribersOf(publisher)
) {
    for (const subscriber of subscribers)
        subscriber.onRemoval?.(values, publisher);
}

export function publishedSelection(subscriber) {
    const keys = subscribedKeys(subscriber);
    if (!keys.length) return [];
    const selector = keys.map(key => keySelector('publish', '=', key)).join(', ');
    const publisher = scopedMatches(subscriber, selector)
        .findLast(candidate => candidate.selection?.length);
    return publisher?.selection ?? [];
}
