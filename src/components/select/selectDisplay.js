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

const DISPLAYS = [
    { matches: select => select.multiple && select.tags, render: tagNodes },
    { matches: select => select.multiple, render: summaryNodes },
    { matches: () => true, render: labelNodes },
];

export function displayNodes(select, choices) {
    if (!choices.length) return [select.placeholder ?? ''];
    return DISPLAYS.find(display => display.matches(select)).render(select, choices);
}
