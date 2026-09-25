/**
 * Templates for the per-page table of contents.
 *
 * Each docs page scans its own <h2>/<h3> headings and renders
 * one anchor per heading. Level-3 headings get subsection styling.
 */

export function renderTocEntry({ id, title, isSubsection }) {
    const level = isSubsection ? 1 : 0;
    return (
        `<li>
            <a href="#${id}" class="level-${level}">${title}</a>
        </li>`
    );
}

export function renderTableOfContents(entries) {
    return (
        `<ul>
            ${entries.map(entry => renderTocEntry(entry)).join('\n')}
        </ul>`
    )
}
