/**
 * Templates for the per-page table of contents.
 *
 * Each docs page scans its own <h2>/<h3> headings and renders
 * one anchor per heading. Level-3 headings get subsection styling.
 */

export function renderTocEntry({ id, title, isSubsection }) {
    const subsectionClass = isSubsection ? ' class="toc-subsection"' : '';

    return `<a href="#${id}"${subsectionClass}>${title}</a>`;
}

export function renderTableOfContents(entries) {
    return entries
        .map(renderTocEntry)
        .join('\n');
}
