/**
 * Templates for previous/next pagination.
 *
 * A missing neighbor (first/last page) renders as an empty
 * placeholder <span> so the two-column layout keeps its shape.
 */

export function renderPaginationLink({ slug, title, direction }) {
    const directionClass = direction === 'next' ? 'next-page' : 'previous-page';
    const directionLabel = direction === 'next' ? 'Next' : 'Previous';

    return (
        `<a href="./${slug}.html" class="${directionClass}">` +
        `<span>${directionLabel}</span>` +
        `${title}` +
        `</a>`
    );
}

export function renderPaginationPlaceholder() {
    return '<span></span>';
}

export function renderPagination(itemsHtml) {
    return itemsHtml.join('\n');
}
