function visibleCount(select, choices) {
    const limit = select.maxOptionsVisible;
    return limit > 0 ? Math.min(limit, choices.length) : choices.length;
}

function createTag(select, label) {
    const tag = select.host.ownerDocument.createElement('ltc-tag');
    tag.setAttribute('size', select.size);
    tag.textContent = label;
    return tag;
}

function createChoiceTag(select, choice) {
    const tag = createTag(select, select.mode.labelOf(choice));
    if (select.inactive) return tag;
    tag.setAttribute('removable', '');
    tag.addEventListener('ltc-remove', event => {
        event.stopPropagation();
        select.removeChoice(choice);
    });
    return tag;
}

function tagNodes(select, choices) {
    const limit = visibleCount(select, choices);
    const tags = choices.slice(0, limit).map(choice => createChoiceTag(select, choice));
    const hidden = choices.length - limit;
    if (hidden > 0) tags.push(createTag(select, `+${hidden}`));
    return tags;
}

function summaryNodes(select, choices) {
    const limit = visibleCount(select, choices);
    const labels = choices.slice(0, limit).map(choice => select.mode.labelOf(choice));
    const hidden = choices.length - limit;
    const shown = labels.join(', ');
    return [hidden > 0 ? `${shown} +${hidden}` : shown];
}

function hasOwnPrefix(select) {
    return select.trigger.querySelector(':scope > [data-slot="prefix"]') !== null;
}

function copyPrefix(prefix) {
    const copy = prefix.cloneNode(true);
    copy.removeAttribute('id');
    copy.setAttribute('aria-hidden', 'true');
    return copy;
}

function prefixNodes(select, choice) {
    if (hasOwnPrefix(select)) return [];
    return select.mode.prefixesOf(choice).map(copyPrefix);
}

function labelNodes(select, [choice]) {
    return [...prefixNodes(select, choice), select.mode.labelOf(choice)];
}

function createPrefixItem(select, choice) {
    const document = select.host.ownerDocument;
    const label = select.mode.labelOf(choice);
    const prefixes = select.mode.prefixesOf(choice);
    const item = document.createElement('span');
    item.className = 'ltc-select-prefix-item';
    item.setAttribute('aria-hidden', 'true');
    if (!prefixes.length) {
        item.textContent = label;
        return item;
    }
    item.title = label;
    item.append(...prefixes.map(copyPrefix));
    return item;
}

function createOverflow(select, hidden) {
    const overflow = select.host.ownerDocument.createElement('span');
    overflow.className = 'ltc-select-overflow';
    overflow.setAttribute('aria-hidden', 'true');
    overflow.textContent = `+${hidden}`;
    return overflow;
}

function createScreenReaderSummary(select, choices) {
    const summary = select.host.ownerDocument.createElement('span');
    summary.className = 'ltc-select-sr-only';
    summary.textContent = choices.map(choice => select.mode.labelOf(choice)).join(', ');
    return summary;
}

function prefixDisplayNodes(select, choices) {
    const limit = visibleCount(select, choices);
    const items = choices.slice(0, limit).map(choice => createPrefixItem(select, choice));
    const hidden = choices.length - limit;
    if (hidden > 0) items.push(createOverflow(select, hidden));
    items.push(createScreenReaderSummary(select, choices));
    return items;
}

function normalizeRendered(result) {
    if (result == null) return [];
    if (typeof result === 'string' || result instanceof Node) return [result];
    if (typeof result[Symbol.iterator] === 'function')
        return [...result].filter(node => node != null);
    return [String(result)];
}

function customNodes(select, choices) {
    return normalizeRendered(select.renderDisplay(choices, select.host));
}

const DISPLAYS = [
    {
        matches: select => typeof select.renderDisplay === 'function',
        render: customNodes,
    },
    { matches: select => select.display === 'prefix', render: prefixDisplayNodes },
    { matches: select => select.multiple && select.tags, render: tagNodes },
    { matches: select => select.multiple, render: summaryNodes },
    { matches: () => true, render: labelNodes },
];

export function displayNodes(select, choices) {
    if (!choices.length) return [select.placeholder ?? ''];
    return DISPLAYS.find(display => display.matches(select)).render(select, choices);
}
