/**
 * Templates for the per-page table of contents.
 *
 * Each docs page scans its own <h2>/<h3> headings and renders
 * one anchor per heading. Level-3 headings get subsection styling.
 */

export function renderTocEntry({ id, title, level }) {
    return (
        `<li>
            <a href="#${id}" class="level-${level - 1}">${title}</a>
        </li>`
    );
}

export function renderTableOfContents(entries) {
    return (
        `<ul>
            ${entries.map(entry => renderTocEntry(entry)).join('\n')}
        </ul>`
    );
}
