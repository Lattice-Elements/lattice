export function renderTocEntry({ id, title, level }) {
    return `<li><a href="#${id}" class="level-${level - 1}">${title}</a></li>`;
}

export function renderTableOfContents(entries) {
    if (!entries.length) return '';
    return `<ul>\n${entries.map(renderTocEntry).join('\n')}\n</ul>`;
}
